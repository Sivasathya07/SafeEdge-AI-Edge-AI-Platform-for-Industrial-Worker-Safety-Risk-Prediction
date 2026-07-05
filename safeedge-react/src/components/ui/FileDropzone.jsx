import { motion } from 'framer-motion';
import { FiUploadCloud } from 'react-icons/fi';

export default function FileDropzone({ onFile, accept, label = 'Drag & drop or click to upload' }) {
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) onFile(file);
  };

  return (
    <motion.label
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      whileHover={{ scale: 1.01 }}
      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:border-brand-orange/50 hover:bg-brand-orange/5 transition-all group"
    >
      <FiUploadCloud className="text-4xl text-slate-500 group-hover:text-brand-orange transition-colors mb-3" />
      <p className="text-sm text-slate-400 group-hover:text-slate-300">{label}</p>
      <p className="text-xs text-slate-600 mt-1">{accept}</p>
      <input type="file" accept={accept} onChange={handleChange} className="hidden" />
    </motion.label>
  );
}
