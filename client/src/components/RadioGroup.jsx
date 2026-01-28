import React from 'react';
import { Form } from 'react-bootstrap';

const RadioGroup = ({ label, name, options, selected, onChange }) => (
  <Form.Group className="mb-3">
    <Form.Label>{label}</Form.Label>
    <div>
      {options.map((opt) => (
        <Form.Check
          inline
          key={opt.value}
          type="radio"
          label={opt.label}
          name={name}
          value={opt.value}
          checked={selected === opt.value}
          onChange={onChange}
        />
      ))}
    </div>
  </Form.Group>
);

export default RadioGroup;
