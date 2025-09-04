import React, { useEffect, useState } from "react";
import styled, { keyframes, css } from "styled-components";

interface ToastProps {
    message: string;
    onClose: () => void;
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

const ToastWrapper = styled.div<{ $visible: boolean }>`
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

    animation: ${({ $visible }) =>
        $visible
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
    font-size: 20px;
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

export const Toast: React.FC<ToastProps> = ({ message, onClose, duration = 4000}) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => handleClose(), duration);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setVisible(false);
        setTimeout(onClose, 300);
    };

    return (
        <ToastWrapper $visible={visible}>
            <ToastBox>
                <TextContainer>
                    <Title>{message}</Title>
                </TextContainer>
                <CloseButton onClick={handleClose}>✕</CloseButton>
            </ToastBox>
        </ToastWrapper>
    );
};
