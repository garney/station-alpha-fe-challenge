import React from "react";
import styled, { css } from "styled-components";
import { ICONS, type IconName } from "./icons";

type ButtonSize = "small" | "medium" | "large";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    iconName?: IconName;
    size?: ButtonSize;
}

const sizeStyles: Record<ButtonSize, ReturnType<typeof css>> = {
    small: css`
    padding: 10px 20px;
    font-size: 1rem;
  `,
    medium: css`
    padding: 12px 24px;
    font-size: 1.2rem;
  `,
    large: css`
    padding: 15px 30px;
    font-size: 1.4rem;
  `,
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

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.20);
  }

  &:active {
    transform: scale(0.94) translateY(2px);
    box-shadow: 0 3px 6px rgba(0,0,0,0.15);
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ButtonText = styled.span`
    margin-left: 5px;
    line-height: 1;
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
    children, iconName, size = "medium", ...props
}) => {
    const Icon = iconName ? ICONS[iconName] : null;
    return (
        <StyledButton $size={size} {...props}>
            {Icon && <Icon size={35} color="currentColor" />}
            <ButtonText>{children}</ButtonText>
        </StyledButton>
    );
};
