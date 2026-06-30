import tkinter as tk
import logging
from controller.mode_manager import Mode

logger = logging.getLogger(__name__)

class ModeIndicator:
    """A floating mode indicator that shows the current mode (Keyboard/Mouse)."""
    
    def __init__(self, parent_root):
        """Initialize the mode indicator."""
        self.parent_root = parent_root
        
        # Create a separate toplevel window for the mode indicator
        self.indicator_window = tk.Toplevel(parent_root)
        self.indicator_window.title("Mode Indicator")
        self.indicator_window.attributes("-topmost", True)
        self.indicator_window.attributes("-alpha", 0.9)
        self.indicator_window.overrideredirect(True)
        
        # Position the indicator in the top-right corner
        self.indicator_window.geometry("150x40+{}+{}".format(
            parent_root.winfo_screenwidth() - 170, 20
        ))
        
        # Create the indicator label
        self.mode_label = tk.Label(
            self.indicator_window,
            text="KEYBOARD",
            font=("Arial", 9, "bold"),  # Slightly smaller font
            fg="white",
            bg="#2E8B57",  # Sea green for keyboard mode
            padx=4,  # Less padding
            pady=2
        )
        self.mode_label.pack(fill=tk.BOTH, expand=True)
        
        logger.info("ModeIndicator initialized")
    
    def update_mode(self, mode):
        """Update the indicator to show the current mode."""
        if mode == Mode.KEYBOARD:
            self.mode_label.config(
                text="KEYBOARD",
                bg="#2E8B57",  # Sea green
                fg="white"
            )
        elif mode == Mode.MOUSE:
            self.mode_label.config(
                text="MOUSE",
                bg="#FF6347",  # Tomato red
                fg="white"
            )
        
        logger.info(f"Mode indicator updated to: {mode.value}")
    
    def show(self):
        """Show the mode indicator."""
        self.indicator_window.deiconify()
    
    def hide(self):
        """Hide the mode indicator."""
        self.indicator_window.withdraw()
    
    def destroy(self):
        """Destroy the mode indicator window."""
        self.indicator_window.destroy()