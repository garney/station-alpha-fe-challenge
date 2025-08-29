import React, { useLayoutEffect, useRef, useState } from "react";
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
  justify-content: center;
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
`;

const IconWrapper = styled.span`
  grid-column: 2;
  line-height: 0;
  display: inline-flex;
`;

const ButtonText = styled.span<{ $fade: boolean }>`
  margin-left: 5px;
  overflow: hidden;
  white-space: nowrap;
  opacity: ${({ $fade }) => ($fade ? 0 : 1)};
  max-width: ${({ $fade }) => ($fade ? 0 : "1000px")};
  transition: opacity 0.7s ease, max-width 0.7s ease;
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
    children,
    iconName,
    size = "large",
    onClick,
    ...props
}) => {
    const [buttonWidth, setButtonWidth] = useState<number | null>(null);
    const [fadeText, setFadeText] = useState(false);

    const buttonRef = useRef<HTMLButtonElement>(null);
    const Icon = iconName ? ICONS[iconName] : null;

    const handleClick = async () => {
        if (!buttonWidth && buttonRef.current) {
            setButtonWidth(buttonRef.current.offsetWidth);
        }
        setFadeText(true);
    };

    useLayoutEffect(() => {
        if (buttonRef.current && buttonWidth !== null) {
            buttonRef.current.style.width = `${buttonWidth}px`;
        }
    }, [buttonWidth]);

    return (
        <StyledButton ref={buttonRef} $size={size} onClick={handleClick} {...props}>
            <IconWrapper>{Icon && <Icon size={35} color="currentColor" />}</IconWrapper>
            <ButtonText $fade={fadeText}>{children}</ButtonText>
        </StyledButton>
    );
};
