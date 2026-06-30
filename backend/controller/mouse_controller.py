import logging
import threading
import time
from controller.system_actions import pyautogui

logger = logging.getLogger(__name__)

class MouseController:
    """Handles mouse control functionality in mouse mode."""
    
    def __init__(self, screen_width, screen_height):
        """Initialize the mouse controller."""
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.last_click_time = 0
        self.last_right_click_time = 0
        self.click_cooldown = 0.5  # seconds
        self.mouse_smoothing = 0.3  # Factor for mouse movement smoothing
        self.last_mouse_x = 0
        self.last_mouse_y = 0
        
        logger.info("MouseController initialized")
    
    def update_mouse_position(self, hand_x, hand_y, frame_width, frame_height):
        """Update mouse cursor position based on hand coordinates."""
        if not pyautogui:
            logger.debug("PyAutoGUI not available for mouse control")
            return
        
        try:
            # Convert hand coordinates to screen coordinates
            # Natural movement - no mirroring
            screen_x = int((hand_x / frame_width) * self.screen_width)
            screen_y = int((hand_y / frame_height) * self.screen_height)
            
            # Apply smoothing to reduce jitter
            smoothed_x = int(self.last_mouse_x * (1 - self.mouse_smoothing) + screen_x * self.mouse_smoothing)
            smoothed_y = int(self.last_mouse_y * (1 - self.mouse_smoothing) + screen_y * self.mouse_smoothing)
            
            # Constrain to screen bounds
            smoothed_x = max(0, min(self.screen_width - 1, smoothed_x))
            smoothed_y = max(0, min(self.screen_height - 1, smoothed_y))
            
            # Move mouse cursor
            pyautogui.moveTo(smoothed_x, smoothed_y)
            
            # Update last position
            self.last_mouse_x = smoothed_x
            self.last_mouse_y = smoothed_y
            
        except Exception as e:
            logger.error(f"Error updating mouse position: {e}")
    
    def handle_click(self):
        """Handle left mouse click with cooldown."""
        if not pyautogui:
            logger.warning("PyAutoGUI not available, cannot perform mouse click")
            return False
        
        current_time = time.time()
        if current_time - self.last_click_time < self.click_cooldown:
            return False
        
        try:
            # Perform left click
            pyautogui.click()
            self.last_click_time = current_time
            logger.info("Mouse left click performed")
            return True
        except Exception as e:
            logger.error(f"Error performing mouse click: {e}")
            return False
    
    def handle_right_click(self):
        """Handle right mouse click with cooldown."""
        if not pyautogui:
            logger.warning("PyAutoGUI not available, cannot perform right mouse click")
            return False
        
        current_time = time.time()
        if current_time - self.last_right_click_time < self.click_cooldown:
            return False
        
        try:
            # Perform right click
            pyautogui.rightClick()
            self.last_right_click_time = current_time
            logger.info("Mouse right click performed")
            return True
        except Exception as e:
            logger.error(f"Error performing right mouse click: {e}")
            return False
    
    def set_mouse_sensitivity(self, sensitivity):
        """Set mouse movement sensitivity (0.1 to 1.0)."""
        self.mouse_smoothing = max(0.1, min(1.0, 1.0 - sensitivity))
        logger.info(f"Mouse sensitivity set to {sensitivity}")
    
    def get_current_position(self):
        """Get current mouse position."""
        return self.last_mouse_x, self.last_mouse_y