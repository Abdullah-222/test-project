// src/utils/form.ts
import type { ChangeEvent, Dispatch, SetStateAction } from 'react';

export type FormErrors = Record<string, string>;

export function createHandleChange<T extends Record<string, any>>(
  setData: Dispatch<SetStateAction<T>>,
  errors?: FormErrors,
  setErrors?: Dispatch<SetStateAction<FormErrors>>
) {
  return (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const name = target.name;

    let newValue: any;
    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      newValue = target.checked;
    } else {
      newValue = target.value;
    }

    setData(prev => ({
      ...prev,
      [name]: newValue,
    }));

    if (errors && setErrors && errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
}