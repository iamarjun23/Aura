import os
import threading
import logging
import cv2
import tkinter as tk
from flask import Flask
from controller.hand_tracker import HandTracker
from views.virtual_keyboard_stable import VirtualKeyboard
from views.config_ui import start_config_server
from controller.mode_manager import ModeManager, Mode
from controller.mouse_controller import MouseController
from views.mode_indicator import ModeIndicator

# Set up logging
logging.basicConfig(level=logging.DEBUG, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def main():
    """Main function to initialize and run the gesture-controlled virtual keyboard."""
    logger.info("Starting Virtual Gesture Keyboard")
    
    # Create the root Tkinter window
    root = tk.Tk()
    root.title("Virtual Gesture Keyboard")
    root.attributes("-topmost", True)  # Keep window on top
    root.attributes("-alpha", 0.8)     # Make window partially transparent

    root.overrideredirect(True)        # Remove window decorations
    
    # Get screen dimensions
    screen_width = root.winfo_screenwidth()
    screen_height = root.winfo_screenheight()
    
    # Position the window at the bottom of the screen, shifted up by 50px to avoid taskbar
    keyboard_width = min(800, screen_width)
    keyboard_height = 350  # Height for QWERTY keyboard
    x_position = (screen_width - keyboard_width) // 2
    y_position = screen_height - keyboard_height - 100  # Shift up by 100px instead of 50
    root.geometry(f"{keyboard_width}x{keyboard_height}+{x_position}+{y_position}")
    
    # Initialize the camera
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        logger.error("Failed to open camera. Exiting.")
        return
    
    # Initialize hand tracker
    hand_tracker = HandTracker()
    
    # Initialize virtual keyboard
    virtual_keyboard = VirtualKeyboard(root, keyboard_width, keyboard_height)
    
    # Initialize mode manager
    mode_manager = ModeManager()
    
    # Initialize mouse controller
    mouse_controller = MouseController(screen_width, screen_height)
    
    # Initialize mode indicator
    mode_indicator = ModeIndicator(root)
    
    # Register mode change callback
    def on_mode_change(new_mode):
        virtual_keyboard.set_mode(new_mode)
        mode_indicator.update_mode(new_mode)
    
    mode_manager.register_mode_change_callback(on_mode_change)
    
    # Function to update hand tracking and keyboard state
    def update():
        success, frame = cap.read()
        if not success:
            logger.warning("Failed to capture frame from camera")
            root.after(10, update)
            return
        
        # Flip the frame horizontally for a more intuitive mirror view
        frame = cv2.flip(frame, 1)
        
        # Process the frame for hand tracking
        hand_tracker.process_frame(frame)
        
        # Update based on hand positions and current mode
        if hand_tracker.is_hand_detected():
            index_pos = hand_tracker.get_index_finger_position()
            thumb_pos = hand_tracker.get_thumb_position()
            
            # Handle fist gesture for mode switching
            if hand_tracker.is_fist_gesture():
                mode_manager.handle_fist_gesture(True)
            
            # Handle different modes
            current_mode = mode_manager.get_current_mode()
            frame_height, frame_width = frame.shape[:2]
            
            if current_mode == Mode.KEYBOARD:
                # Scale the positions to the keyboard dimensions
                scaled_x = int((index_pos[0] / frame_width) * keyboard_width)
                scaled_y = int((index_pos[1] / frame_height) * keyboard_height)
                
                # Update cursor position on keyboard
                virtual_keyboard.update_cursor_position(scaled_x, scaled_y)
                
                # Check if pinch gesture is detected for keyboard clicks
                if hand_tracker.is_pinch_gesture():
                    virtual_keyboard.handle_click(scaled_x, scaled_y)
            
            elif current_mode == Mode.MOUSE:
                # Update mouse cursor position
                mouse_controller.update_mouse_position(
                    index_pos[0], index_pos[1], frame_width, frame_height
                )
                
                # Check if pinch gesture is detected for left mouse clicks
                if hand_tracker.is_pinch_gesture():
                    if mouse_controller.handle_click():
                        virtual_keyboard.show_status("Left Click")
                
                # Check if right-click gesture is detected (index + middle finger touch)
                if hand_tracker.is_right_click_gesture():
                    if mouse_controller.handle_right_click():
                        virtual_keyboard.show_status("Right Click")
        
        # Display debug window with hand landmarks if enabled
        if os.environ.get("DEBUG_MODE", "False").lower() == "true":
            hand_tracker.draw_landmarks(frame)
            cv2.imshow("Hand Tracking", frame)
            cv2.waitKey(1)
        
        # Schedule the next update
        root.after(10, update)
    
    # Start the update loop
    update()
    
    # Start the configuration server in a separate thread
    config_thread = threading.Thread(target=start_config_server, daemon=True)
    config_thread.start()
    
    # Start the Tkinter main loop
    root.mainloop()
    
    # Clean up resources
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()