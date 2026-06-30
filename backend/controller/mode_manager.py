import logging
import time
from enum import Enum

logger = logging.getLogger(__name__)

class Mode(Enum):
    KEYBOARD = "keyboard"
    MOUSE = "mouse"

class ModeManager:
    """Manages switching between keyboard and mouse modes based on hand gestures."""
    
    def __init__(self):
        """Initialize the mode manager."""
        self.current_mode = Mode.KEYBOARD
        self.last_fist_detection_time = 0
        self.fist_detection_cooldown = 2.0  # 2 seconds cooldown to prevent rapid toggling
        self.mode_change_callbacks = []
        
        logger.info("ModeManager initialized in keyboard mode")
    
    def register_mode_change_callback(self, callback):
        """Register a callback to be called when mode changes."""
        self.mode_change_callbacks.append(callback)
    
    def get_current_mode(self):
        """Get the current mode."""
        return self.current_mode
    
    def is_keyboard_mode(self):
        """Check if currently in keyboard mode."""
        return self.current_mode == Mode.KEYBOARD
    
    def is_mouse_mode(self):
        """Check if currently in mouse mode."""
        return self.current_mode == Mode.MOUSE
    
    def handle_fist_gesture(self, is_fist_detected):
        """Handle fist gesture detection for mode switching."""
        current_time = time.time()
        
        # Check if fist is detected and cooldown has passed
        if is_fist_detected and (current_time - self.last_fist_detection_time) > self.fist_detection_cooldown:
            self._toggle_mode()
            self.last_fist_detection_time = current_time
    
    def _toggle_mode(self):
        """Toggle between keyboard and mouse modes."""
        if self.current_mode == Mode.KEYBOARD:
            self.current_mode = Mode.MOUSE
            logger.info("Switched to mouse mode")
        else:
            self.current_mode = Mode.KEYBOARD
            logger.info("Switched to keyboard mode")
        
        # Notify all registered callbacks about the mode change
        for callback in self.mode_change_callbacks:
            try:
                callback(self.current_mode)
            except Exception as e:
                logger.error(f"Error calling mode change callback: {e}")
    
    def force_keyboard_mode(self):
        """Force switch to keyboard mode."""
        if self.current_mode != Mode.KEYBOARD:
            self.current_mode = Mode.KEYBOARD
            logger.info("Forced switch to keyboard mode")
            for callback in self.mode_change_callbacks:
                try:
                    callback(self.current_mode)
                except Exception as e:
                    logger.error(f"Error calling mode change callback: {e}")
    
    def force_mouse_mode(self):
        """Force switch to mouse mode."""
        if self.current_mode != Mode.MOUSE:
            self.current_mode = Mode.MOUSE
            logger.info("Forced switch to mouse mode")
            for callback in self.mode_change_callbacks:
                try:
                    callback(self.current_mode)
                except Exception as e:
                    logger.error(f"Error calling mode change callback: {e}")