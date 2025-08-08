import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const Input = (props: InputProps) => <input {...props} />;
export default Input;
