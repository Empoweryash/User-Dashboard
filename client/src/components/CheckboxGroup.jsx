import React from 'react';
import { Form } from 'react-bootstrap';

const CheckboxGroup = ({ label, options, selectedValues, onChange }) => (
  <Form.Group className="mb-3">
    <Form.Label>{label}</Form.Label>
    <div>
      {options.map((opt) => (
        <Form.Check
          inline
          key={opt.value}
          type="checkbox"
          label={opt.label}
          value={opt.value}
          checked={selectedValues.includes(opt.value)}
          onChange={onChange}
        />
      ))}
    </div>
  </Form.Group>
);

export default CheckboxGroup;
