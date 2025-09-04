import React, { useEffect, useRef, useState } from "react";
import styled, { keyframes, css } from "styled-components";

interface ToastProps {
    message: string | null;
    visible: boolean;
    onClose?: () => void;
    duration?: number;
}

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -20px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
`;

const slideOut = keyframes`
  from {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -20px);
  }
`;

const ToastWrapper = styled.div<{ $animateIn: boolean }>`
  background: #fff;
  border: 1px solid #e5e7eb;
  border-left: 10px solid #333;
  box-shadow: 0px 25px 80px #777;
  border-radius: 9px;
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;

  animation: ${({ $animateIn }) =>
        $animateIn
            ? css`${slideIn} 0.3s ease-out forwards`
            : css`${slideOut} 0.3s ease-in forwards`};
`;

const ToastBox = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 400px;
  max-width: 500px;
  padding: 25px 20px;
`;

const TextContainer = styled.div`
  flex: 1;
`;

const Title = styled.p`
  padding: 10px 10px;
  font-size: 18px;
  font-weight: 500;
  color: #111827;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #4b5563;
  font-size: 25px;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #000;
  }
`;

export const Toast: React.FC<ToastProps> = ({ message, visible, onClose, duration = 4000 }) => {
    const [show, setShow] = useState(visible);
    const [animateIn, setAnimateIn] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const handleClose = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setAnimateIn(false);
        setTimeout(() => {
            setShow(false);
            onClose?.();
        }, 300);
    };

    useEffect(() => {
        if (visible) {
            setShow(true);
            setAnimateIn(true);
            // auto-dismiss timer
            timerRef.current = setTimeout(() => {
                handleClose();
            }, duration);
        } else {
            // trigger slide-out
            setAnimateIn(false);
            const t = setTimeout(() => {
                setShow(false);
                onClose?.();
            }, 300);
            return () => clearTimeout(t);
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [visible, duration]);

    if (!show) return null;

    return (
        <ToastWrapper $animateIn={animateIn}>
            <ToastBox>
                <TextContainer>
                    <Title>{message}</Title>
                </TextContainer>
                <CloseButton onClick={handleClose}>✕</CloseButton>
            </ToastBox>
        </ToastWrapper>
    );
};
