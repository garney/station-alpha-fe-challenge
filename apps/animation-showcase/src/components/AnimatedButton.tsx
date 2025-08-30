import React, { useEffect, useRef, useState, MutableRefObject } from "react";
import styled, { css } from "styled-components";
import { ICONS, type IconName } from "./icons";
import type { IconBaseProps } from "react-icons";
import { usePrefersReducedMotion } from './../utils/reducedMotion'

type ButtonSize = "small" | "medium" | "large";

type IconSize = number

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    textStart: string
    textEnd: string
    iconName?: IconName;
    size?: ButtonSize;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

const sizeStyles: Record<ButtonSize, ReturnType<typeof css>> = {
    small: css`padding: 12px 24px; font-size: 1rem;`,
    medium: css`padding: 15px 30px; font-size: 1.2rem;`,
    large: css`padding: 20px 40px; font-size: 1.4rem;`,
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
  transition: width 0.5s ease, padding 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.1s ease, box-shadow 0.2s ease;
  box-shadow: 4px 7px 8px rgba(23, 107, 255, 0.35);

  &:hover {
    transform: translateY(-3px);
  }

  &:active {
    transform: scale(0.94) translateY(2px);
  }
`;

const IconWrapper = styled.span<{ $iconSize: IconSize }>`
  position: relative;
  width: ${({ $iconSize }) => `${$iconSize}px`};
  height: ${({ $iconSize }) => `${$iconSize}px`};
  flex: 0 0 ${({ $iconSize }) => `${$iconSize}px`};
  display: inline-block;
`;

const IconCheckmark = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.3s ease;
`;

const ButtonText = styled.span<{ $fade: boolean }>`
  margin-left: ${({ $fade }) => ($fade ? 0 : "10px")};
  white-space: nowrap;
  opacity: ${({ $fade }) => ($fade ? 0 : 1)};
  max-width: ${({ $fade }) => ($fade ? 0 : "1000px")};
  transition: opacity 0.5s ease, max-width 0.5s ease, margin-left 0.5s ease;
`;

export const AnimatedButton: React.FC<ButtonProps> = ({
    textStart,
    textEnd,
    iconName,
    size = "large",
    onClick,
    ...props
}) => {
    const Icon = (iconName ? ICONS[iconName] : null) as unknown as React.ComponentType<IconBaseProps> | null;
    const CheckMarkIcon = ICONS["fa:check"] as unknown as React.ComponentType<IconBaseProps>;

    // set icon size based on button size
    let iconSize: number = 40
    size === 'small' ? iconSize = 25 : size === 'medium' ? iconSize = 28 : size === 'large' ? iconSize = 40 : iconSize = 40

    const buttonRef: MutableRefObject<HTMLButtonElement | null> = useRef(null);
    const iconRef: MutableRefObject<HTMLSpanElement | null> = useRef(null);

    const [buttonWidth, setButtonWidth] = useState<number | null>(null);
    const [hideText, setHideText] = useState(false);
    const [showCheckMark, setShowCheckMark] = useState(false);

    const prefersReducedMotion = usePrefersReducedMotion();

    const handleClick = async (): Promise<void> => {

        // conditional skip animation
        if (prefersReducedMotion) {
            return;
        }

        // delay
        await new Promise((resolve) => setTimeout(resolve, 350))

        // get button width
        if (!buttonWidth && buttonRef.current) {
            setButtonWidth(buttonRef.current.offsetWidth);
        }

        // fade button text & center icon
        setHideText(true);

        // delay
        await new Promise((resolve) => setTimeout(resolve, 400))

        // get styles before changes
        if (!buttonRef.current || !iconRef.current) return;
        const button = buttonRef.current;
        const styles = window.getComputedStyle(button);
        const originalStyles = {
            width: styles.width,
            borderRadius: styles.borderRadius,
            paddingInline: styles.getPropertyValue("padding-inline"),
        };

        // make button shrink
        button.style.width = `0px`;

        // delay
        await new Promise((resolve) => setTimeout(resolve, 200))

        // make button perfectly round
        button.style.borderRadius = "50%";

        // button squeeze in
        const paddingInline = styles.getPropertyValue("padding-inline");
        const padding = parseFloat(paddingInline);
        const newPadding = padding * 0.85;
        button.style.paddingInline = `${newPadding}px`;

        // delay
        await new Promise((resolve) => setTimeout(resolve, 900))

        // button squeeze out
        button.style.paddingInline = `${padding}px`;

        // icon fade out & check mark fade in
        setShowCheckMark(true)

        // delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // make button bigger (revert styles)
        button.style.width = originalStyles.width;
        button.style.borderRadius = originalStyles.borderRadius;
        button.style.paddingInline = originalStyles.paddingInline;

        // delay
        await new Promise((resolve) => setTimeout(resolve, 144))

        // show text again (textEnd)
        setHideText(false);
    };

    // set button width (fixes glitch)
    useEffect(() => {
        if (buttonRef.current && buttonWidth !== null) {
            buttonRef.current.style.width = `${buttonWidth}px`;
        }
    }, [buttonWidth]);

    return (
        <StyledButton
            ref={buttonRef}
            type="button"
            $size={size}
            onClick={handleClick}
            aria-label={`${textStart} button`}
            {...props}
        >
            <IconWrapper ref={iconRef} $iconSize={iconSize}>
                {Icon && !showCheckMark && <Icon size={iconSize} color="currentColor" aria-hidden="true" />}
                {showCheckMark && <IconCheckmark>
                    {CheckMarkIcon && <CheckMarkIcon size={iconSize} color="currentColor" aria-hidden="true" />}
                </IconCheckmark>}
            </IconWrapper>
            <ButtonText $fade={hideText}>{!showCheckMark ? textStart : textEnd}</ButtonText>
        </StyledButton>
    );
};
