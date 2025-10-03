import React, { useState, useRef } from 'react';
import { AIService } from '../../../services/ai.service';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string) => Promise<void>;
  isLoading: boolean;
  error?: string | null;
  projectId: number;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  isOpen,
  onClose,
  onGenerate,
  isLoading,
  error,
  projectId,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      try {
        await onGenerate(prompt.trim());
        setPrompt(''); // Limpiar el prompt después de generar exitosamente
      } catch (error) {
        console.error('Error en AIAssistant:', error);
      }
    }
  };

  const handleClose = () => {
    setPrompt('');
    if (isRecording) {
      stopRecording();
    }
    onClose();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await sendAudioToBackend(audioBlob);
        
        // Detener todas las pistas de audio
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (error) {
      console.error('Error al acceder al micrófono:', error);
      alert('No se pudo acceder al micrófono. Por favor, permite el acceso.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudioToBackend = async (audioBlob: Blob) => {
    setIsProcessingAudio(true);
    try {
      console.log('Enviando audio al backend...');
      console.log('Project ID:', projectId);
      
      const result = await AIService.generateDiagramFromAudio(projectId, audioBlob);
      
      console.log('Respuesta del servidor:', result);

      // Usar la transcripción como prompt si viene
      if (result.prompt) {
        setPrompt(result.prompt);
      }
      
      // El diagrama ya se generó y guardó automáticamente en el backend
      // Solo notificar al componente padre si es necesario
      if (result.mermaidCode) {
        await onGenerate(result.prompt || '');
      }
      
    } catch (error) {
      console.error('Error al enviar audio:', error);
      alert('Error al procesar el audio. Intenta nuevamente.');
    } finally {
      setIsProcessingAudio(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal">
        {/* Header */}
        <div className="ai-modal-header">
          <h3 className="ai-modal-title">
            ✨ Asistente IA
          </h3>
          <button
            onClick={handleClose}
            className="ai-modal-close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="ai-modal-body">
          <p className="ai-modal-description">
            Describe el diagrama UML que quieres generar en lenguaje natural:
          </p>
          
          {error && (
            <div className="ai-modal-error">
              <p>❌ Error: {error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="ai-textarea-container">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ejemplo: 'Crear un diagrama de clases para un sistema de ventas con Cliente, Producto, Venta y DetalleVenta'"
                className="ai-modal-textarea"
                disabled={isLoading || isProcessingAudio}
              />
              
              {/* Botón de micrófono */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`ai-mic-button ${isRecording ? 'recording' : ''}`}
                disabled={isLoading || isProcessingAudio}
                title={isRecording ? 'Detener grabación' : 'Grabar audio'}
              >
                {isRecording ? '⏹️' : '🎤'}
              </button>
            </div>
            
            {isRecording && (
              <div className="ai-recording-indicator">
                <span className="recording-dot"></span>
                Grabando... Click en ⏹️ para detener
              </div>
            )}
            
            {isProcessingAudio && (
              <div className="ai-processing-indicator">
                🔄 Procesando audio y generando diagrama...
              </div>
            )}
            
            <div className="ai-modal-actions">
              <button
                type="button"
                onClick={handleClose}
                className="ai-modal-cancel"
                disabled={isLoading || isRecording || isProcessingAudio}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!prompt.trim() || isLoading || isRecording || isProcessingAudio}
                className={`ai-modal-submit ${!prompt.trim() || isLoading || isRecording || isProcessingAudio ? 'disabled' : ''}`}
              >
                {isLoading ? 'Generando...' : 'Generar Diagrama'}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="ai-modal-footer">
          <p className="ai-modal-tip">
            💡 Tip: Sé específico sobre las clases, atributos y relaciones que necesitas
          </p>
        </div>
      </div>
    </div>
  );
};
