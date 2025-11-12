import React, { useState, useRef } from 'react';
import { AIService } from '../../../services/ai.service';
import { convertWebmToMp3 } from '../../../utils/audioConverter';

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
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true  // Configuración simple sin restricciones
      });
      
      // Intentar usar un formato más compatible
      let options = {};
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        options = { mimeType: 'audio/webm;codecs=opus' };
      }
      
      const mediaRecorder = new MediaRecorder(stream, options);
      console.log('🎙️ Formato de grabación:', mediaRecorder.mimeType);
      console.log('🎤 Stream activo:', stream.active);
      console.log('🔊 Tracks de audio:', stream.getAudioTracks().length);
      
      // Verificar que el track está habilitado
      stream.getAudioTracks().forEach((track, index) => {
        console.log(`🎵 Track ${index}:`, {
          enabled: track.enabled,
          muted: track.muted,
          label: track.label,
        });
      });
      
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        console.log('📦 Chunk recibido:', event.data.size, 'bytes');
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorder.mimeType || 'audio/webm;codecs=opus';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        console.log('🎤 Audio Blob creado:', audioBlob.size, 'bytes');
        console.log('📊 Total chunks:', audioChunksRef.current.length);
        console.log('🎵 Tipo MIME:', mimeType);
        
        if (audioBlob.size === 0) {
          console.error('❌ El audio está vacío');
          alert('No se grabó audio. Intenta de nuevo.');
          return;
        }
        
        if (audioBlob.size < 1000) {
          console.warn('⚠️ El audio es muy corto (< 1KB)');
          alert('El audio es muy corto. Graba por más tiempo.');
          return;
        }
        
        await sendAudioToBackend(audioBlob);
        
        // Detener todas las pistas de audio
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start(100);  // Capturar chunks cada 100ms
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      console.log('🎙️ Grabación iniciada');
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
      console.log('🔄 Convirtiendo audio webm → wav...');
      
      // Convertir webm a wav
      const wavBlob = await convertWebmToMp3(audioBlob);  // La función ahora convierte a WAV
      
      console.log('📤 Enviando audio wav al backend...');
      console.log('Project ID:', projectId);
      
      const result = await AIService.generateDiagramFromAudio(projectId, wavBlob);
      
      console.log('✅ Respuesta del servidor:', result);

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
