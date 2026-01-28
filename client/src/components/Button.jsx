import React from 'react';
import { Button as BootstrapButton } from 'react-bootstrap';

const Button = ({ text, type, onClick, variant = 'primary', disabled }) => (
  <BootstrapButton type={type} onClick={onClick} variant={variant} disabled={disabled}>
    {text}
  </BootstrapButton>
);

export default Button;
