import React from "react";
import { Image, ImageStyle, ViewStyle } from "react-native";

interface LogoProps {
  size?: number;
  style?: ImageStyle;
  containerStyle?: ViewStyle;
}

export const Logo: React.FC<LogoProps> = ({
  size = 120,
  style,
  containerStyle,
}) => {
  return (
    <Image
      source={require("../assets/logo.jpg")}
      style={[
        {
          width: size,
          height: size,
          resizeMode: "contain",
        },
        style,
      ]}
    />
  );
};

export default Logo;
