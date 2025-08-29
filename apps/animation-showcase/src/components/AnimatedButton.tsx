import React, { useState } from "react";
import styled, { css } from "styled-components";
import { ICONS, type IconName } from "./icons";

type ButtonSize = "small" | "medium" | "large";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    iconName?: IconName;
    size?: ButtonSize;
}

const sizeStyles: Record<ButtonSize, ReturnType<typeof css>> = {
    small: css`padding: 10px 20px; font-size: 1rem;`,
    medium: css`padding: 12px 24px; font-size: 1.2rem;`,
    large: css`padding: 15px 30px; font-size: 1.4rem;`,
};

const StyledButton = styled.button<{ $size: ButtonSize }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  border-radius: 50px;
  background-color: #176bff;
  color: white;
  font-weight: 500;
  cursor: pointer;
  ${({ $size }) => sizeStyles[$size]}
  transition: transform 0.1s ease, box-shadow 0.2s ease;
  box-shadow: 4px 7px 8px rgba(23, 107, 255, 0.35);

  &:hover {
    transform: translateY(-3px);
  }

  &:active {
    transform: scale(0.94) translateY(2px);
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ButtonText = styled.span<{ $fading: boolean }>`
  margin-left: 5px;
  line-height: 1;
  opacity: ${({ $fading }) => ($fading ? 0 : 1)};
  transition: opacity 0.7s ease;
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
    children,
    iconName,
    size = "large",
    onClick,
    ...props
}) => {
    const Icon = iconName ? ICONS[iconName] : null;
    const [fading, setFading] = useState(false);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        setFading(true);
        onClick?.(e);
    };

    return (
        <StyledButton $size={size} onClick={handleClick} {...props}>
            {Icon && <Icon size={35} color="currentColor" />}
            <ButtonText $fading={fading}>{children}</ButtonText>
        </StyledButton>
    );
};
