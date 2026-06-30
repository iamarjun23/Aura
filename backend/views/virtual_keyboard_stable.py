import tkinter as tk
import logging
import threading
import time
from controller.system_actions import perform_action
from controller.mode_manager import Mode

logger = logging.getLogger(__name__)

class VirtualKeyboard:
    """Class to create and manage the virtual keyboard overlay."""
    
    def __init__(self, root, width, height):
        """Initialize the virtual keyboard UI."""
        self.root = root
        self.width = width
        self.height = height
        
        # Create main frame
        self.main_frame = tk.Frame(root, bg="#1E1E1E")
        self.main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Create canvas for drawing the keyboard
        self.canvas = tk.Canvas(self.main_frame, bg="#1E1E1E", 
                               highlightthickness=0, width=width, height=height)
        self.canvas.pack(fill=tk.BOTH, expand=True)
        
        # Dictionary to store button information (coordinates, action, etc.)
        self.buttons = {}
        
        # Create cursor indicator
        self.cursor = self.canvas.create_oval(0, 0, 20, 20, fill="red", outline="white", width=2)
        self.canvas.itemconfigure(self.cursor, state="hidden")  # Hide initially
        
        # Cooldown mechanism to prevent multiple clicks
        self.last_click_time = 0
        self.click_cooldown = 0.5  # seconds
        
        # Mode management
        self.current_mode = Mode.KEYBOARD
        self.is_dimmed = False
        
        # Create the keyboard layout
        self._create_keyboard_layout()
        
        # Create a label to show status messages
        self.status_label = tk.Label(self.main_frame, text="", fg="white", bg="#1E1E1E")
        self.status_label.pack(side=tk.BOTTOM, pady=5)
        
        logger.info("Virtual keyboard initialized")
        
        # Add a minimize button
        self.minimize_button = tk.Button(self.main_frame, text="▼", command=self._minimize,
                                        bg="#333333", fg="white", bd=0, padx=10)
        self.minimize_button.place(x=width-30, y=0)
        
        # Add a close button
        self.close_button = tk.Button(self.main_frame, text="✕", command=self._quit,
                                    bg="#333333", fg="white", bd=0, padx=10)
        self.close_button.place(x=width-60, y=0)
        
        # Flag to track if keyboard is minimized
        self.is_minimized = False
        self.original_height = height
        
        # Enable dragging the keyboard window by mouse
        self._add_dragging_support()
    
    def _create_keyboard_layout(self):
        """Create the keyboard layout with buttons."""
        # Define button colors
        btn_bg = "#333333"
        btn_fg = "white"
        
        # Calculate button dimensions based on keyboard size
        btn_width = self.width / 12
        btn_height = self.height / 5
        
        # Function row buttons (websites and applications)
        function_buttons = [
            ("Google", lambda: perform_action("open_google")),
            ("YouTube", lambda: perform_action("open_youtube")),
            ("Gmail", lambda: perform_action("open_gmail")),
            ("Maps", lambda: perform_action("open_maps")),
            ("Music", lambda: perform_action("open_music")),
            ("News", lambda: perform_action("open_news"))
        ]
        
        # Create function row buttons
        x_offset = 10
        y_offset = 10
        for i, (label, action) in enumerate(function_buttons):
            button_x = x_offset + i * (btn_width + 5)
            button_y = y_offset
            
            # Create button rectangle and text
            button_rect = self.canvas.create_rectangle(
                button_x, button_y, 
                button_x + btn_width, button_y + btn_height,
                fill=btn_bg, outline="#555555", width=2, tags=f"button_{label}"
            )
            
            button_text = self.canvas.create_text(
                button_x + btn_width/2, button_y + btn_height/2,
                text=label, fill=btn_fg, tags=f"text_{label}"
            )
            
            # Store button information
            self.buttons[label] = {
                "rect": button_rect,
                "text": button_text,
                "action": action,
                "coords": (button_x, button_y, button_x + btn_width, button_y + btn_height)
            }
        
        # Add QWERTY keyboard layout - First row (QWERTYUIOP)
        qwerty_row1 = [
            ("Q", lambda: perform_action("key_q")),
            ("W", lambda: perform_action("key_w")),
            ("E", lambda: perform_action("key_e")),
            ("R", lambda: perform_action("key_r")),
            ("T", lambda: perform_action("key_t")),
            ("Y", lambda: perform_action("key_y")),
            ("U", lambda: perform_action("key_u")),
            ("I", lambda: perform_action("key_i")),
            ("O", lambda: perform_action("key_o")),
            ("P", lambda: perform_action("key_p")),
            ("⌫", lambda: perform_action("backspace"))
        ]
        
        y_offset += btn_height + 10  # Adjust offset as shortcut row is removed
        for i, (label, action) in enumerate(qwerty_row1):
            button_x = x_offset + i * (btn_width + 5)
            button_y = y_offset
            
            button_rect = self.canvas.create_rectangle(
                button_x, button_y, 
                button_x + btn_width, button_y + btn_height,
                fill=btn_bg, outline="#555555", width=2, tags=f"button_{label}"
            )
            
            button_text = self.canvas.create_text(
                button_x + btn_width/2, button_y + btn_height/2,
                text=label, fill=btn_fg, tags=f"text_{label}"
            )
            
            self.buttons[label] = {
                "rect": button_rect,
                "text": button_text,
                "action": action,
                "coords": (button_x, button_y, button_x + btn_width, button_y + btn_height)
            }
            
        # Add QWERTY keyboard layout - Second row (ASDFGHJKL)
        qwerty_row2 = [
            ("A", lambda: perform_action("key_a")),
            ("S", lambda: perform_action("key_s")),
            ("D", lambda: perform_action("key_d")),
            ("F", lambda: perform_action("key_f")),
            ("G", lambda: perform_action("key_g")),
            ("H", lambda: perform_action("key_h")),
            ("J", lambda: perform_action("key_j")),
            ("K", lambda: perform_action("key_k")),
            ("L", lambda: perform_action("key_l")),
            ("Enter", lambda: perform_action("enter"))
        ]
        
        y_offset += btn_height + 5
        # Add a slight offset to center the second row
        x_row2_offset = x_offset + btn_width / 2
        for i, (label, action) in enumerate(qwerty_row2):
            button_width = btn_width
            if label == "Enter":
                button_width = btn_width * 1.5  # Make Enter key wider
                
            button_x = x_row2_offset + i * (btn_width + 5)
            button_y = y_offset
            
            button_rect = self.canvas.create_rectangle(
                button_x, button_y, 
                button_x + button_width, button_y + btn_height,
                fill=btn_bg, outline="#555555", width=2, tags=f"button_{label}"
            )
            
            button_text = self.canvas.create_text(
                button_x + button_width/2, button_y + btn_height/2,
                text=label, fill=btn_fg, tags=f"text_{label}"
            )
            
            self.buttons[label] = {
                "rect": button_rect,
                "text": button_text,
                "action": action,
                "coords": (button_x, button_y, button_x + button_width, button_y + btn_height)
            }
        
        # Add QWERTY keyboard layout - Third row (ZXCVBNM)
        qwerty_row3 = [
            ("Shift", lambda: perform_action("shift")),
            ("Z", lambda: perform_action("key_z")),
            ("X", lambda: perform_action("key_x")),
            ("C", lambda: perform_action("key_c")),
            ("V", lambda: perform_action("key_v")),
            ("B", lambda: perform_action("key_b")),
            ("N", lambda: perform_action("key_n")),
            ("M", lambda: perform_action("key_m")),
            ("Shift", lambda: perform_action("shift"))
        ]
        
        y_offset += btn_height + 5
        # Add a slight offset to center the third row
        x_row3_offset = x_offset + btn_width
        for i, (label, action) in enumerate(qwerty_row3):
            button_width = btn_width
            if label == "Shift":
                button_width = btn_width * 1.5  # Make Shift keys wider
                
            button_x = x_row3_offset + i * (btn_width + 5)
            button_y = y_offset
            
            button_rect = self.canvas.create_rectangle(
                button_x, button_y, 
                button_x + button_width, button_y + btn_height,
                fill=btn_bg, outline="#555555", width=2, tags=f"button_{label}"
            )
            
            button_text = self.canvas.create_text(
                button_x + button_width/2, button_y + btn_height/2,
                text=label, fill=btn_fg, tags=f"text_{label}"
            )
            
            self.buttons[label] = {
                "rect": button_rect,
                "text": button_text,
                "action": action,
                "coords": (button_x, button_y, button_x + button_width, button_y + btn_height)
            }
        
        # Add spacebar and control keys
        y_offset += btn_height + 5
        
        # Left Ctrl
        button_rect = self.canvas.create_rectangle(
            x_offset, y_offset, 
            x_offset + btn_width * 1.2, y_offset + btn_height,
            fill=btn_bg, outline="#555555", width=2, tags="button_Ctrl"
        )
        
        button_text = self.canvas.create_text(
            x_offset + (btn_width * 1.2)/2, y_offset + btn_height/2,
            text="Ctrl", fill=btn_fg, tags="text_Ctrl"
        )
        
        self.buttons["Ctrl"] = {
            "rect": button_rect,
            "text": button_text,
            "action": lambda: perform_action("ctrl"),
            "coords": (x_offset, y_offset, x_offset + btn_width * 1.2, y_offset + btn_height)
        }
        
        # Spacebar
        space_x = x_offset + btn_width * 1.2 + 5
        space_width = btn_width * 8
        button_rect = self.canvas.create_rectangle(
            space_x, y_offset, 
            space_x + space_width, y_offset + btn_height,
            fill=btn_bg, outline="#555555", width=2, tags="button_Space"
        )
        
        button_text = self.canvas.create_text(
            space_x + space_width/2, y_offset + btn_height/2,
            text="Space", fill=btn_fg, tags="text_Space"
        )
        
        self.buttons["Space"] = {
            "rect": button_rect,
            "text": button_text,
            "action": lambda: perform_action("space"),
            "coords": (space_x, y_offset, space_x + space_width, y_offset + btn_height)
        }
        
        # Right Ctrl
        r_ctrl_x = space_x + space_width + 5
        button_rect = self.canvas.create_rectangle(
            r_ctrl_x, y_offset, 
            r_ctrl_x + btn_width * 1.2, y_offset + btn_height,
            fill=btn_bg, outline="#555555", width=2, tags="button_CtrlR"
        )
        
        button_text = self.canvas.create_text(
            r_ctrl_x + (btn_width * 1.2)/2, y_offset + btn_height/2,
            text="Ctrl", fill=btn_fg, tags="text_CtrlR"
        )
        
        self.buttons["CtrlR"] = {
            "rect": button_rect,
            "text": button_text,
            "action": lambda: perform_action("ctrl"),
            "coords": (r_ctrl_x, y_offset, r_ctrl_x + btn_width * 1.2, y_offset + btn_height)
        }
    
    def update_cursor_position(self, x, y):
        """Update the position of the cursor indicator."""
        # Show the cursor
        self.canvas.itemconfigure(self.cursor, state="normal")
        
        # Move the cursor to the new position
        cursor_size = 20
        self.canvas.coords(self.cursor, x - cursor_size/2, y - cursor_size/2, 
                          x + cursor_size/2, y + cursor_size/2)
        
        # Highlight button under cursor
        self._highlight_button_at_position(x, y)
    
    def _highlight_button_at_position(self, x, y):
        """Highlight the button at the given position."""
        # Reset all buttons to default appearance
        for button_info in self.buttons.values():
            self.canvas.itemconfigure(button_info["rect"], fill="#333333", width=2)
        
        # Check if cursor is over a button
        for label, button_info in self.buttons.items():
            x1, y1, x2, y2 = button_info["coords"]
            if x1 <= x <= x2 and y1 <= y <= y2:
                # Highlight the button
                self.canvas.itemconfigure(button_info["rect"], fill="#555555", width=3)
                return
    
    def handle_click(self, x, y):
        """Handle a click event at the given position."""
        # Only handle clicks in keyboard mode
        if self.current_mode != Mode.KEYBOARD:
            return
            
        # Check if cooldown has passed
        current_time = time.time()
        if current_time - self.last_click_time < self.click_cooldown:
            return
        
        # Update last click time
        self.last_click_time = current_time
        
        # Check if click is on a button
        for label, button_info in self.buttons.items():
            x1, y1, x2, y2 = button_info["coords"]
            if x1 <= x <= x2 and y1 <= y <= y2:
                # Visual feedback for click
                self._flash_button(button_info["rect"])
                
                # Execute button action
                try:
                    button_info["action"]()
                    self.show_status(f"Activated: {label}")
                    logger.info(f"Button clicked: {label}")
                except Exception as e:
                    self.show_status(f"Error: {str(e)}")
                    logger.error(f"Error executing action for button {label}: {str(e)}")
                return
    
    def _flash_button(self, button_id):
        """Provide visual feedback by flashing a button."""
        original_color = self.canvas.itemcget(button_id, "fill")
        
        # Flash the button
        def flash():
            self.canvas.itemconfigure(button_id, fill="#00AAFF")
            self.root.after(100, lambda: self.canvas.itemconfigure(button_id, fill=original_color))
        
        # Start the flash in a separate thread to avoid blocking
        threading.Thread(target=flash).start()
    
    def show_status(self, message):
        """Show a status message."""
        self.status_label.config(text=message)
        
        # Clear the message after 2 seconds
        self.root.after(2000, lambda: self.status_label.config(text=""))
    
    def set_mode(self, mode):
        """Set the current mode and update visual appearance accordingly."""
        self.current_mode = mode
        
        if mode == Mode.MOUSE:
            self._dim_keyboard()
        else:
            self._restore_keyboard()
    
    def _dim_keyboard(self):
        """Dim the keyboard when in mouse mode."""
        if not self.is_dimmed:
            self.root.attributes("-alpha", 0.3)  # Make more transparent
            self.is_dimmed = True
            
            # Change button colors to indicate inactive state
            for button_info in self.buttons.values():
                self.canvas.itemconfigure(button_info["rect"], fill="#222222", outline="#333333")
                self.canvas.itemconfigure(button_info["text"], fill="#666666")
    
    def _restore_keyboard(self):
        """Restore normal keyboard appearance when in keyboard mode."""
        if self.is_dimmed:
            self.root.attributes("-alpha", 0.8)  # Restore normal transparency
            self.is_dimmed = False
            
            # Restore button colors
            for button_info in self.buttons.values():
                self.canvas.itemconfigure(button_info["rect"], fill="#333333", outline="#555555")
                self.canvas.itemconfigure(button_info["text"], fill="white")
    
    def _minimize(self):
        """Minimize or restore the keyboard."""
        if not self.is_minimized:
            # Minimize
            self.root.geometry(f"{self.width}x50+{self.root.winfo_x()}+{self.root.winfo_y()}")
            self.minimize_button.config(text="▲")
            self.is_minimized = True
            # Hide the canvas
            self.canvas.pack_forget()
        else:
            # Restore
            self.root.geometry(f"{self.width}x{self.original_height}+{self.root.winfo_x()}+{self.root.winfo_y()}")
            self.minimize_button.config(text="▼")
            self.is_minimized = False
            # Show the canvas again
            self.canvas.pack(fill=tk.BOTH, expand=True)
    
    def _quit(self):
        """Close the application."""
        self.root.quit()
    
    def _add_dragging_support(self):
        """Enable dragging the keyboard window by mouse."""
        self._drag_data = {'x': 0, 'y': 0}
        def start_drag(event):
            self._drag_data['x'] = event.x_root
            self._drag_data['y'] = event.y_root
        def do_drag(event):
            dx = event.x_root - self._drag_data['x']
            dy = event.y_root - self._drag_data['y']
            x = self.root.winfo_x() + dx
            y = self.root.winfo_y() + dy
            self.root.geometry(f"+{x}+{y}")
            self._drag_data['x'] = event.x_root
            self._drag_data['y'] = event.y_root
        # Bind mouse events to the main frame for dragging
        self.main_frame.bind('<ButtonPress-1>', start_drag)
        self.main_frame.bind('<B1-Motion>', do_drag)