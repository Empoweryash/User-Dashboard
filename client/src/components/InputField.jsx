import React from 'react';
import { Form } from 'react-bootstrap';

const InputField = ({ label, type, name, value, onChange, placeholder, required, error, onBlur, onFocus }) => {
  const controlProps = {
    type,
    name,
    onChange,
    placeholder,
    required,
    isInvalid: !!error,
    onBlur,
    onFocus,
    style: {
      borderRadius: '10px',
      padding: '12px 15px',
      border: '2px solid #e5e7eb',
      transition: 'all 0.3s ease',
      fontSize: '14px'
    }
  };
  if (type !== 'file') controlProps.value = value;

  return (
    <Form.Group className="mb-3">
      <Form.Label style={{ fontWeight: 500, color: '#1f2937' }}>{label}</Form.Label>
      <Form.Control {...controlProps} />
      {error && <Form.Control.Feedback type="invalid" style={{ display: 'block', marginTop: '0.5rem', color: '#ef4444', fontSize: '13px', fontWeight: 500 }}>{error}</Form.Control.Feedback>}
    </Form.Group>
  );
};

export default InputField;
