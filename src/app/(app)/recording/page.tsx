
"use client";

import { useState, useRef, useEffect, useContext, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Video, Mic, MicOff, VideoOff, Play, Pause, StopCircle, Download, Camera } from 'lucide-react';
import { RepairsContext } from '@/context/repairs-context';
import { RecordingContext } from '@/context/recording-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function RecordingPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  
  const { getTicketById } = useContext(RepairsContext);
  const { addRecording } = useContext(RecordingContext);
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const ticket = orderId ? getTicketById(orderId) : null;

  const getCameras = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      setCameras(videoDevices);
      if (videoDevices.length > 0 && !selectedCamera) {
        setSelectedCamera(videoDevices[0].deviceId);
      }
    } catch (error) {
      console.error('Error enumerating devices:', error);
    }
  }, [selectedCamera]);

  const setupStream = useCallback(async () => {
    // Stop any existing stream
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: true,
        video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setHasCameraPermission(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // After getting permission, enumerate devices to get labels
      await getCameras();

    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Acceso a Cámara Denegado',
        description: 'Por favor, activa los permisos de cámara en tu navegador.',
      });
    }
  }, [selectedCamera, toast, getCameras]);

  useEffect(() => {
    setupStream();
    
    // Cleanup function
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
    }
  }, [setupStream]);
  
  const startRecording = () => {
    if (streamRef.current) {
      setRecordedVideoUrl(null);
      recordedChunksRef.current = [];
      
      mediaRecorderRef.current = new MediaRecorder(streamRef.current);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        if (orderId) {
            addRecording({ orderId, videoUrl: url });
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
      toast({ title: 'Grabación Iniciada' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      toast({ title: 'Grabación Detenida', description: 'El video está listo para descargar.'});
    }
  };

  const togglePauseResume = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        toast({ title: 'Grabación Reanudada' });
      } else {
        mediaRecorderRef.current.pause();
        toast({ title: 'Grabación Pausada' });
      }
      setIsPaused(!isPaused);
    }
  };
  
  const handleCameraChange = (deviceId: string) => {
    setSelectedCamera(deviceId);
  }

  return (
    <div className="flex flex-col gap-8">
       <div>
        <h1 className="font-headline text-3xl font-bold">Sistema de Grabación</h1>
        <p className="text-muted-foreground">
          Graba el proceso de revisión o reparación para control de calidad.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orden de Reparación{orderId ? `: #${orderId}` : ''}</CardTitle>
          {ticket ? (
             <CardDescription>Grabando proceso para: {ticket.device} - {ticket.customer}</CardDescription>
          ) : (
            <CardDescription>Inicia una grabación desde una orden en la página de "Reparaciones".</CardDescription>
          )}
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-8">
            <div className='space-y-4'>
                <div className='relative aspect-video bg-muted rounded-lg overflow-hidden'>
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted={isMuted} />
                     {hasCameraPermission === false && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4">
                            <VideoOff className="h-12 w-12 mb-4"/>
                            <p className="text-center font-semibold">Cámara no disponible</p>
                            <p className="text-center text-sm">Revisa los permisos de tu navegador.</p>
                        </div>
                    )}
                    {isRecording && (
                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-md text-sm">
                            <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                            GRABANDO
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="camera-select">Seleccionar Cámara</Label>
                   <Select value={selectedCamera} onValueChange={handleCameraChange} disabled={cameras.length === 0 || isRecording}>
                      <SelectTrigger id="camera-select">
                        <SelectValue placeholder="Seleccionar cámara..." />
                      </SelectTrigger>
                      <SelectContent>
                        {cameras.map(camera => (
                          <SelectItem key={camera.deviceId} value={camera.deviceId}>
                            <div className="flex items-center gap-2">
                                <Camera className="h-4 w-4" />
                                {camera.label || `Cámara ${cameras.indexOf(camera) + 1}`}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                </div>

                 <div className="flex justify-center items-center gap-4">
                    <Button onClick={() => setIsMuted(!isMuted)} variant="outline" size="icon">
                        {isMuted ? <MicOff /> : <Mic />}
                    </Button>

                    {!isRecording ? (
                        <Button onClick={startRecording} disabled={!hasCameraPermission}>
                            <Play className="mr-2" /> Iniciar Grabación
                        </Button>
                    ) : (
                       <>
                        <Button onClick={togglePauseResume} variant="secondary">
                            {isPaused ? <Play className="mr-2" /> : <Pause className="mr-2" />}
                            {isPaused ? 'Reanudar' : 'Pausar'}
                        </Button>
                        <Button onClick={stopRecording} variant="destructive">
                            <StopCircle className="mr-2" /> Detener
                        </Button>
                       </>
                    )}
                </div>
            </div>

            <div className='space-y-4'>
                <h3 className="font-semibold">Grabación Finalizada</h3>
                {recordedVideoUrl ? (
                    <div className='space-y-4'>
                        <video src={recordedVideoUrl} controls className="w-full aspect-video rounded-lg" />
                        <Button asChild>
                            <a href={recordedVideoUrl} download={`reparacion_orden_${orderId || 'video'}.webm`}>
                                <Download className="mr-2" />
                                Descargar Video
                            </a>
                        </Button>
                    </div>
                ) : (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
                        <p>El video grabado aparecerá aquí.</p>
                    </div>
                )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
