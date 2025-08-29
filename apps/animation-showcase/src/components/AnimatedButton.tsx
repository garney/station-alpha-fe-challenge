import React from "react";
import styled, { css } from "styled-components";

type ButtonSize = "small" | "medium" | "large";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  size?: ButtonSize;
}

const sizeStyles: Record<ButtonSize, ReturnType<typeof css>> = {
  small: css`
    padding: 8px 16px;
    font-size: 1rem;
  `,
  medium: css`
    padding: 12px 24px;
    font-size: 1.2rem;
  `,
  large: css`
    padding: 20px 40px;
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

  /* Animation */
  transition: all 0.3s ease;

  ${({ $size }) => sizeStyles[$size]}

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
  children,
  icon,
  size = "medium",
  ...props
}) => {
  return (
    <StyledButton $size={size} {...props}>
      {icon && <span>{icon}</span>}
      <span>{children}</span>
    </StyledButton>
  );
};
