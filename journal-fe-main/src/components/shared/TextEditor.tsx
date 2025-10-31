import { type FC, useMemo } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

// Optional: Register any custom modules or formats here
// e.g., import { AlignClass } from 'quill-align-class';
// Quill.register('formats/align', AlignClass, true);

export interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}

const TextEditor: FC<TextEditorProps> = ({ value, onChange, placeholder = "Write something...", readOnly = false }) => {
  // Memoize modules to avoid re-creating on every render
  const modules = useMemo(() => ({
    toolbar: readOnly
      ? false
      : [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ align: [] }], // alignment
          ["link", "image"],
          ["clean"],
        ],
  }), [readOnly]);

  const formats = useMemo(() => [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "align",
    "link",
    "image",
  ], []);

  return (
    <div className="text-editor">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        readOnly={readOnly}
      />
    </div>
  );
};

export default TextEditor;