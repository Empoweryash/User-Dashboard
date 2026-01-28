import React from 'react';
import { Form } from 'react-bootstrap';

const SelectField = ({ label, name, value, onChange, options, required, error, onBlur }) => (
  <Form.Group className="mb-3">
    <Form.Label>{label}</Form.Label>
    <Form.Select name={name} value={value} onChange={onChange} required={required} isInvalid={!!error} onBlur={onBlur}>
      <option value="">Select {label}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </Form.Select>
    {error && <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>}
  </Form.Group>
);

export default SelectField;
