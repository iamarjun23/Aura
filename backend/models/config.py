import json
import os
import logging

logger = logging.getLogger(__name__)

# Default configuration
DEFAULT_CONFIG = {
    "pinch_threshold": 40,  # Distance threshold for pinch detection (in pixels)
    "right_click_threshold": 35,  # Distance threshold for right-click detection (in pixels)
    "click_cooldown": 0.5,  # Cooldown between clicks (in seconds)
    "show_debug_window": False,  # Whether to show the debug window with hand tracking
    "keyboard_opacity": 0.8,  # Opacity of the keyboard overlay (0.0-1.0)
    "keyboard_position": "bottom",  # Position of the keyboard (top, bottom, left, right)
    "custom_actions": {}  # Custom user-defined actions
}

# Config file path
CONFIG_FILE = "gesture_keyboard_config.json"

# In-memory config cache
_config = None

def get_config():
    """Get the current configuration, loading from file if needed."""
    global _config
    
    if _config is None:
        _config = load_config()
    
    return _config

def load_config():
    """Load configuration from file or create with defaults if not exists."""
    try:
        if os.path.exists(CONFIG_FILE):
            with open(CONFIG_FILE, 'r') as f:
                config = json.load(f)
                logger.info(f"Loaded configuration from {CONFIG_FILE}")
                
                # Merge with defaults to ensure all keys exist
                for key, value in DEFAULT_CONFIG.items():
                    if key not in config:
                        config[key] = value
                
                return config
        else:
            # Create default config file
            save_config(DEFAULT_CONFIG)
            logger.info(f"Created default configuration file {CONFIG_FILE}")
            return DEFAULT_CONFIG.copy()
    
    except Exception as e:
        logger.error(f"Error loading configuration: {str(e)}")
        return DEFAULT_CONFIG.copy()

def save_config(config):
    """Save configuration to file."""
    try:
        with open(CONFIG_FILE, 'w') as f:
            json.dump(config, f, indent=4)
        
        # Update in-memory config
        global _config
        _config = config.copy()
        
        logger.info(f"Saved configuration to {CONFIG_FILE}")
        return True
    
    except Exception as e:
        logger.error(f"Error saving configuration: {str(e)}")
        return False

def update_config(key, value):
    """Update a specific configuration value."""
    config = get_config()
    config[key] = value
    return save_config(config)
