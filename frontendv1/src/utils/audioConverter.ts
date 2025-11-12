import toWav from 'audiobuffer-to-wav';

export async function convertWebmToWav(webmBlob: Blob): Promise<Blob> {
  try {
    console.log('🔄 Iniciando conversión webm → wav...');
    console.log('📦 Tamaño webm:', webmBlob.size, 'bytes');

    // 1. Convertir Blob a ArrayBuffer
    const arrayBuffer = await webmBlob.arrayBuffer();
    
    // 2. Crear AudioContext para decodificar
    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    console.log('🎵 Audio decodificado:', {
      duration: audioBuffer.duration,
      sampleRate: audioBuffer.sampleRate,
      channels: audioBuffer.numberOfChannels,
    });

    // 3. Convertir AudioBuffer a WAV
    const wavArrayBuffer = toWav(audioBuffer);
    
    // 4. Crear Blob WAV
    const wavBlob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
    
    console.log('✅ Conversión completada');
    console.log('📦 Tamaño wav:', wavBlob.size, 'bytes');
    
    // Cerrar AudioContext
    await audioContext.close();
    
    return wavBlob;
  } catch (error) {
    console.error('❌ Error en conversión webm → wav:', error);
    throw new Error('No se pudo convertir el audio');
  }
}

// Alias para mantener compatibilidad
export const convertWebmToMp3 = convertWebmToWav;
