import React, { useState } from 'react';
import TextEditor from '../components/shared/TextEditor';

const EditorDemo: React.FC = () => {
  const [content, setContent] = useState<string>('');

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '1rem' }}>Text Editor Demo</h1>

      <TextEditor
        value={content}
        onChange={setContent}
        placeholder="Start writing your post..."
      />

      <h2 style={{ marginTop: '2rem' }}>Live Preview</h2>
      <div
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '1rem',
          minHeight: '200px',
          backgroundColor: '#fafafa',
        }}
        // Rendering formatted HTML from the editor
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
};

export default EditorDemo;

/*
Usage:
1. Ensure `TextEditor.tsx` is in the same folder.
2. In your app's entry (e.g. App.tsx or a route file), import and render:

   import EditorDemo from './EditorDemo';

   function App() {
     return <EditorDemo />;
   }

3. Run your development server and navigate to see the editor and live preview in action.
*/
