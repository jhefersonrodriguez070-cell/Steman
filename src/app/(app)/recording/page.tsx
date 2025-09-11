
"use client";

import { useState, useRef, useEffect, useContext } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Video, Mic, MicOff, VideoOff, Play, Pause, StopCircle, Download } from 'lucide-react';
import { RepairsContext } from '@/context/repairs-context';
import { RecordingContext } from '@/context/recording-context';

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

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const ticket = orderId ? getTicketById(orderId) : null;

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Acceso a Cámara Denegado',
          description: 'Por favor, activa los permisos de cámara en tu navegador.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);
  
  const startRecording = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      setRecordedVideoUrl(null);
      recordedChunksRef.current = [];
      const stream = videoRef.current.srcObject as MediaStream;
      mediaRecorderRef.current = new MediaRecorder(stream);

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
