import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useApp } from '../context/AppContext'
import { Upload, File, FileImage, Trash2, Eye, Download, X, FolderOpen } from 'lucide-react'
import toast from 'react-hot-toast'

const FILE_CATEGORIES = ['All', 'Lab Results', 'Prescriptions', 'Imaging', 'Reports', 'Other']

export default function FileManager() {
  const { files, addFile, deleteFile } = useApp()
  const [category, setCategory] = useState('All')
  const [lightbox, setLightbox] = useState(null)
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback(async (accepted) => {
    setUploading(true)
    for (const file of accepted) {
      await new Promise(r => setTimeout(r, 600))
      const reader = new FileReader()
      reader.onload = () => {
        addFile({
          id: 'f_' + Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          type: file.type,
          category: file.type.includes('image') ? 'Imaging' : 'Reports',
          url: reader.result,
          uploadedAt: new Date().toLocaleDateString('en-UG'),
          uploadedTime: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }),
        })
        toast.success(`${file.name} uploaded successfully`)
      }
      reader.readAsDataURL(file)
    }
    setUploading(false)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [], 'text/*': [] },
    maxSize: 10 * 1024 * 1024,
  })

  const filtered = files.filter(f => category === 'All' || f.category === category)

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const isImage = (type) => type?.startsWith('image/')

  return (
    <div>
      {/* Dropzone */}
      <div {...getRootProps()} style={{
        border: `2px dashed ${isDragActive ? 'rgba(26,111,232,0.6)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: 16,
        padding: '2.5rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: isDragActive ? 'rgba(26,111,232,0.06)' : 'rgba(255,255,255,0.02)',
        transition: 'all 0.2s',
        marginBottom: '1.5rem',
      }}>
        <input {...getInputProps()} />
        <div style={{ width: 56, height: 56, background: 'rgba(26,111,232,0.12)', border: '1px solid rgba(26,111,232,0.25)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          {uploading ? (
            <span style={{ width: 24, height: 24, border: '3px solid rgba(26,111,232,0.3)', borderTopColor: '#1a6fe8', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'block' }} />
          ) : (
            <Upload size={24} color="#1a6fe8" />
          )}
        </div>
        <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, color: 'white', marginBottom: '0.4rem' }}>
          {isDragActive ? 'Drop files here' : 'Upload Medical Files'}
        </p>
        <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
          Drag & drop or click to browse — PDF, images up to 10MB
        </p>
      </div>

      {/* Categories */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: '1.25rem' }}>
        {FILE_CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)} className={`tab-btn ${category === c ? 'active' : ''}`}>
            {c} {c === 'All' ? `(${files.length})` : ''}
          </button>
        ))}
      </div>

      {/* File grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
          <FolderOpen size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>No files uploaded yet.</p>
          <p style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>Upload your medical records, lab results, and more.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3" style={{ gap: 14 }}>
          {filtered.map(file => (
            <div key={file.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Preview */}
              {isImage(file.type) ? (
                <div style={{ height: 140, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', background: '#010812' }} onClick={() => setLightbox(file)}>
                  <img src={file.url} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : (
                <div style={{ height: 80, borderRadius: 10, background: 'rgba(26,111,232,0.06)', border: '1px solid rgba(26,111,232,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <File size={28} color="#1a6fe8" />
                  <span style={{ color: '#60a5fa', fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace' }}>
                    {file.name.split('.').pop()?.toUpperCase()}
                  </span>
                </div>
              )}

              <div>
                <div style={{ fontWeight: 600, color: 'white', fontSize: '0.85rem', fontFamily: 'Sora, sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{file.category}</span>
                  <span style={{ color: '#475569', fontSize: '0.72rem' }}>{formatSize(file.size)}</span>
                </div>
                <div style={{ color: '#475569', fontSize: '0.72rem', marginTop: 4 }}>{file.uploadedAt} at {file.uploadedTime}</div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {isImage(file.type) && (
                  <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '0.4rem', fontSize: '0.75rem' }} onClick={() => setLightbox(file)}>
                    <Eye size={14} /> View
                  </button>
                )}
                <a href={file.url} download={file.name} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '0.4rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                  <Download size={14} /> Download
                </a>
                <button style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '0.4rem 0.6rem', cursor: 'pointer', color: '#f87171', display: 'flex', alignItems: 'center' }}
                  onClick={() => { deleteFile(file.id); toast.success('File deleted') }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={() => setLightbox(null)}>
          <button style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
            <X size={20} />
          </button>
          <img src={lightbox.url} alt={lightbox.name} style={{ maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: 12 }} onClick={e => e.stopPropagation()} />
          <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', borderRadius: 10, padding: '0.5rem 1rem', color: 'white', fontSize: '0.85rem' }}>
            {lightbox.name}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
