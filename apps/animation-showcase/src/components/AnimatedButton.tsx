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
    large: css`padding: 15px 35px; font-size: 1.4rem;`,
};

const StyledButton = styled.button<{ $size: ButtonSize }>`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50px;
  background-color: #176bff;
  color: white;
  font-weight: 500;
  cursor: pointer;
  ${({ $size }) => sizeStyles[$size]}
  transition: width 0.5s ease, transform 0.1s ease, box-shadow 0.2s ease;
  box-shadow: 4px 7px 8px rgba(23, 107, 255, 0.35);

  &:hover {
    transform: translateY(-3px);
  }

  &:active {
    transform: scale(0.94) translateY(2px);
  }
`;

const IconWrapper = styled.span`
  line-height: 0;
  display: inline-flex;
`;

const ButtonText = styled.span<{ $fade: boolean }>`
  margin-left: ${({ $fade }) => ($fade ? 0 : "10px")};
  white-space: nowrap;
  opacity: ${({ $fade }) => ($fade ? 0 : 1)};
  max-width: ${({ $fade }) => ($fade ? 0 : "1000px")};
  transition: opacity 0.5s ease, max-width 0.5s ease, margin-left 0.5s ease;
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
    children,
    iconName,
    size = "large",
    onClick,
    ...props
}) => {
    const Icon = iconName ? ICONS[iconName] : null;

    const buttonRef = useRef<HTMLButtonElement>(null);
    const iconRef = useRef<HTMLSpanElement>(null);

    const [buttonWidth, setButtonWidth] = useState<number | null>(null);
    const [fadeText, setFadeText] = useState(false);

    const handleClick = async () => {

        // small delay after click
        await new Promise((resolve) => setTimeout(resolve, 250))

        // get button width
        if (!buttonWidth && buttonRef.current) {
            setButtonWidth(buttonRef.current.offsetWidth);
        }

        // fade button text
        setFadeText(true);

        setTimeout(() => {
            if (!buttonRef.current || !iconRef.current) return;
            const button = buttonRef.current;
            const icon = iconRef.current;
            const style = getComputedStyle(button);
            const paddingX = parseFloat(style.paddingLeft || "0") + parseFloat(style.paddingRight || "0");
            const target = Math.ceil(icon.offsetWidth + paddingX);
            button.style.width = `${target}px`;
        }, 400);
    };

    // immediately set width
    useLayoutEffect(() => {
        if (buttonRef.current && buttonWidth !== null) {
            buttonRef.current.style.width = `${buttonWidth}px`;
        }
    }, [buttonWidth]);

    return (
        <StyledButton ref={buttonRef} $size={size} onClick={handleClick} {...props}>
            <IconWrapper ref={iconRef}>
                {Icon && <Icon size={35} color="currentColor" />}
            </IconWrapper>
            <ButtonText $fade={fadeText}>{children}</ButtonText>
        </StyledButton>
    );
};
