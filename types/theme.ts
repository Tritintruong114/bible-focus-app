export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    gold: string;
    navy: string;
    cream: string;
    white: string;
  };
  typography: {
    h1: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    h2: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    h3: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    body: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    caption: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

export const theme: Theme = {
  colors: {
    primary: "#2C5F2D", // Deep forest green - represents growth and life
    secondary: "#8B4513", // Saddle brown - represents earth and grounding
    accent: "#DAA520", // Goldenrod - represents divine light and wisdom
    background: "#FDF6E3", // Cream - represents purity and clarity
    surface: "#FFFFFF", // White - represents holiness
    text: "#2C3E50", // Dark blue-gray - represents depth and wisdom
    textSecondary: "#7F8C8D", // Light gray - represents humility
    border: "#E8E8E8", // Light gray border
    success: "#27AE60", // Green - represents growth and blessing
    warning: "#F39C12", // Orange - represents caution and preparation
    error: "#E74C3C", // Red - represents sin and repentance
    gold: "#FFD700", // Gold - represents divine presence
    navy: "#1B4F72", // Navy blue - represents trust and faith
    cream: "#FDF6E3", // Cream - represents peace and comfort
    white: "#FFFFFF", // White - for button text
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: "bold",
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: "bold",
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: "600",
      lineHeight: 28,
    },
    body: {
      fontSize: 16,
      fontWeight: "normal",
      lineHeight: 24,
    },
    caption: {
      fontSize: 14,
      fontWeight: "normal",
      lineHeight: 20,
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
};
