import { useState } from 'react';

export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);

  // Spread onto an input: <Field {...bind('title')} />
  const bind = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (event) => setValues((old) => ({ ...old, [name]: event.target.value })),
  });

  return { values, setValues, bind };
}
