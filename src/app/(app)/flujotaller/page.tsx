
"use client";

import { useState, useContext, useRef, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { PlusCircle, X, ChevronRight, CheckCircle, XCircle, ListTodo, Play, Pause, Timer, PackageSearch, Settings2, Wrench, Video, Mic, MicOff, VideoOff, StopCircle, Download, Camera, ClipboardList } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RepairsContext } from '@/context/repairs-context';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { WorkflowContext, WorkflowProcess } from '@/context/workflow-context';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { RepairTicket, finishedDeviceLocations } from '@/lib/data';
import { ManagePartsDialog } from './_components/manage-parts-dialog';
import { SettingsContext } from '@/context/settings-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RecordingContext } from '@/context/recording-context';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ProductsContext } from '@/context/products-context';
import { CurrencyContext } from '@/context/currency-context';

const processSteps = [
  "Verificación de Accesorios",
  "Revisión para Diagnóstico",
  "Coste de Reparación",
  "Autorización del Propietario",
  "En Reparación",
  "En Prueba",
  "Terminado"
];


export default function WorkflowPage() {
  const { activeProcesses, pausedProcesses, addProcess, removeProcess, pauseProcess, resumeProcess, advanceStep, updateProcessStatus, updateProcessLocation } = useContext(WorkflowContext);
  const { tickets, getTicketById, updateTicket } = useContext(RepairsContext);
  const { workflowProcessLimit } = useContext(SettingsContext);
  const { addRecording } = useContext(RecordingContext);
  const { getProductById } = useContext(ProductsContext);
  const { currencySymbol } = useContext(CurrencyContext);

  const [isPausedListOpen, setIsPausedListOpen] = useState(false);
  const [processToPause, setProcessToPause] = useState<string | null>(null);
  const [pauseReason, setPauseReason] = useState<"Falta de tiempo" | "Pendiente por repuesto">("Falta de tiempo");
  const [selectedProcess, setSelectedProcess] = useState<WorkflowProcess | null>(null);
  const [isManagePartsOpen, setIsManagePartsOpen] = useState(false);
  const [processForParts, setProcessForParts] = useState<string | null>(null);
  const [finalizingProcess, setFinalizingProcess] = useState<{ process: WorkflowProcess; repaired: boolean } | null>(null);
  const [finalLocation, setFinalLocation] = useState('');

  // UI State
  const [isRecordingPanelOpen, setIsRecordingPanelOpen] = useState(false);
  const [isAddProcessPanelOpen, setIsAddProcessPanelOpen] = useState(false);


  // Recording state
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

  const { toast } = useToast();
  
  const pendingTickets = tickets.filter(ticket => 
    !activeProcesses.some(p => p.id === ticket.id) &&
    !pausedProcesses.some(p => p.id === ticket.id)
  );

  const handleAddProcess = (ticket: RepairTicket) => {
    if (activeProcesses.length >= workflowProcessLimit) {
      toast({ title: "Límite Alcanzado", description: `No puedes tener más de ${workflowProcessLimit} procesos activos.`, variant: "destructive"});
      return;
    }
    if (activeProcesses.some(p => p.id === ticket.id) || pausedProcesses.some(p => p.id === ticket.id)) {
        toast({ title: "Información", description: "Esa orden ya está en el flujo de trabajo.", variant: "default" });
        return;
    }
    addProcess(ticket);
    toast({ title: 'Proceso Añadido', description: `La orden #${ticket.id} se ha añadido al flujo de trabajo.` });
  };

  const handlePauseProcess = () => {
    if(processToPause && pauseReason) {
      pauseProcess(processToPause, pauseReason);
      if(selectedProcess?.id === processToPause) setSelectedProcess(null);
      setProcessToPause(null);
    }
  }

  const handleResumeProcess = (processId: string) => {
    if (activeProcesses.length >= workflowProcessLimit) {
      toast({ title: "Límite Alcanzado", description: `No puedes tener más de ${workflowProcessLimit} procesos activos para reanudar.`, variant: "destructive"});
      return;
    }
    resumeProcess(processId);
  }

  const handleCompleteStep = (processId: string, currentStep: number) => {
    if(currentStep < processSteps.length -1) {
        advanceStep(processId);
    }
  }

  const handleAuthorization = (processId: string, accepted: boolean) => {
    const ticket = getTicketById(processId);
    if (!ticket) return;

    if (accepted) {
        advanceStep(processId);
        updateTicket({...ticket, status: 'En reparación'});
    } else {
        updateProcessStatus(processId, 'rejected');
        updateTicket({...ticket, status: 'Cancelado'});
    }
  }

  const handleFinishProcess = (process: WorkflowProcess, repaired: boolean) => {
    setFinalizingProcess({ process, repaired });
  }

  const handleConfirmFinish = () => {
    if (!finalizingProcess || !finalLocation) {
        toast({ title: 'Ubicación requerida', description: 'Por favor, selecciona una ubicación final para el equipo.', variant: 'destructive' });
        return;
    }
    
    const { process, repaired } = finalizingProcess;
    updateProcessStatus(process.id, repaired ? 'completed' : 'rejected');
    
    const ticket = getTicketById(process.id);
    if(ticket) {
        const finalStatus = repaired ? 'Completado' : 'Cancelado';
        const updatedTicket: RepairTicket = {...ticket, status: finalStatus, location: finalLocation };
        updateTicket(updatedTicket);
        updateProcessLocation(process.id, finalLocation);
    }
    
    toast({ title: 'Proceso finalizado', description: `La orden #${process.id} ha sido marcada como terminada.`});
    setFinalizingProcess(null);
    setFinalLocation('');
  }

  const handleOpenPartsManager = (processId: string) => {
    setProcessForParts(processId);
    setIsManagePartsOpen(true);
  }

  const handleSelectProcess = (process: WorkflowProcess) => {
    if (isRecording) {
      toast({ title: 'Grabación en curso', description: 'Por favor, detén la grabación actual antes de seleccionar otro proceso.', variant: 'destructive'});
      return;
    }
    setSelectedProcess(process);
  }

  const togglePanel = (panel: 'recording' | 'addProcess') => {
    if (panel === 'recording') {
        setIsRecordingPanelOpen(prev => !prev);
        setIsAddProcessPanelOpen(false);
    } else if (panel === 'addProcess') {
        setIsAddProcessPanelOpen(prev => !prev);
        setIsRecordingPanelOpen(false);
    }
  }


  // --- Recording Logic ---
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
        // Mute by default, controlled by user
        videoRef.current.muted = true;
        setIsMuted(true);
      }
      
      await getCameras();

    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      if(selectedProcess && isRecordingPanelOpen) {
        toast({
          variant: 'destructive',
          title: 'Acceso a Cámara Denegado',
          description: 'Por favor, activa los permisos de cámara en tu navegador.',
        });
      }
    }
  }, [selectedCamera, toast, getCameras, selectedProcess, isRecordingPanelOpen]);

  useEffect(() => {
    if (selectedProcess && isRecordingPanelOpen) {
        setupStream();
    }
    
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
    }
  }, [setupStream, selectedProcess, isRecordingPanelOpen]);

  const startRecording = () => {
    if (streamRef.current && selectedProcess) {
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
        addRecording({ orderId: selectedProcess.id, videoUrl: url });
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
      toast({ title: 'Grabación Detenida', description: 'El video está listo para ver o descargar.'});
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
    <TooltipProvider>
    <div className="flex h-[calc(100vh-8rem)]">
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex-shrink-0 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold">Flujo de Trabajo del Taller</h1>
            <p className="text-muted-foreground">
              Visualiza, gestiona y graba el progreso de cada reparación. (Máx: {workflowProcessLimit} activos)
            </p>
          </div>
          <div className='flex items-center gap-2'>
              <Button variant="outline" onClick={() => setIsPausedListOpen(true)}>
                  <ListTodo className="mr-2 h-4 w-4" />
                  Ver Pendientes ({pausedProcesses.length})
              </Button>

              <AlertDialog open={isPausedListOpen} onOpenChange={setIsPausedListOpen}>
                  <AlertDialogContent className="max-w-lg">
                      <AlertDialogHeader>
                          <AlertDialogTitle>Reparaciones en Pausa</AlertDialogTitle>
                          <AlertDialogDescription>
                            Procesos que están pendientes por falta de tiempo o repuestos.
                          </AlertDialogDescription>
                      </AlertDialogHeader>
                      <ScrollArea className='h-96'>
                          <div className='space-y-3 p-1'>
                              {pausedProcesses.length > 0 ? (
                                  pausedProcesses.map(p => (
                                  <Card key={p.id} className="p-4">
                                      <div className='flex justify-between items-center'>
                                          <div>
                                              <p className='font-bold'>Orden #{p.id}</p>
                                              <p className='text-sm'>{p.ticket.device}</p>
                                              <p className='text-xs text-muted-foreground'>Motivo: {p.pauseReason}</p>
                                          </div>
                                          <Button size="sm" onClick={() => handleResumeProcess(p.id)}>
                                              <Play className='mr-2 h-4 w-4' /> Reanudar
                                          </Button>
                                      </div>
                                  </Card>
                              ))
                              ) : <p className='text-sm text-center text-muted-foreground py-8'>No hay reparaciones en pausa.</p>}
                          </div>
                      </ScrollArea>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cerrar</AlertDialogCancel>
                      </AlertDialogFooter>
                  </AlertDialogContent>
              </AlertDialog>
          </div>
        </div>

        <AlertDialog open={!!processToPause} onOpenChange={(open) => !open && setProcessToPause(null)}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Pausar Proceso de Reparación</AlertDialogTitle>
                  <AlertDialogDescription>
                      Selecciona el motivo por el cual se pausará esta orden.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <div className='py-4'>
                  <RadioGroup value={pauseReason} onValueChange={(v) => setPauseReason(v as any)}>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Falta de tiempo" id="r1" />
                          <Label htmlFor="r1" className="flex items-center gap-2"><Timer className="h-4 w-4"/> Falta de tiempo</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Pendiente por repuesto" id="r2" />
                          <Label htmlFor="r2" className="flex items-center gap-2"><PackageSearch className="h-4 w-4" /> Pendiente por repuesto</Label>
                      </div>
                  </RadioGroup>
              </div>
              <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setProcessToPause(null)}>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handlePauseProcess}>Pausar Proceso</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <ManagePartsDialog
            isOpen={isManagePartsOpen}
            onOpenChange={setIsManagePartsOpen}
            processId={processForParts}
        />

        {/* Workflow Processes */}
        <div className='flex-1 flex flex-col gap-4'>
            <h2 className='text-xl font-bold'>Procesos Activos</h2>
            <ScrollArea className="flex-1 w-full whitespace-nowrap">
            <div className="flex gap-6 pb-4">
            {activeProcesses.map((process, index) => {
                const hasUsedParts = process.usedParts && process.usedParts.length > 0;
                let usedPartsCost = 0;
                if (hasUsedParts) {
                    usedPartsCost = process.usedParts.reduce((acc, part) => {
                        const product = getProductById(part.productId);
                        return acc + (product ? product.price * part.quantity : 0);
                    }, 0);
                }

                return (
                <Card 
                key={process.id} 
                className={cn(
                    "w-[420px] shrink-0 inline-block whitespace-normal transition-all duration-300 cursor-pointer",
                    selectedProcess && selectedProcess.id !== process.id && 'opacity-40',
                    selectedProcess && selectedProcess.id === process.id && 'ring-2 ring-primary'
                )}
                onClick={() => handleSelectProcess(process)}
                >
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-base">Orden #{process.ticket.id}</CardTitle>
                            <p className="text-sm text-muted-foreground">{process.ticket.device}</p>
                            <p className="text-sm font-medium">{process.ticket.customer}</p>
                        </div>
                        <div className='flex'>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setProcessToPause(process.id);}}>
                                <Pause className="h-4 w-4"/>
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); removeProcess(process.id)}}>
                                <X className="h-4 w-4"/>
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {processSteps.map((step, stepIndex) => {
                        const isCompleted = stepIndex < process.currentStep;
                        const isActive = stepIndex === process.currentStep;
                        const isPending = stepIndex > process.currentStep;
                        
                        return (
                            <div key={stepIndex} className={cn(
                                "p-3 rounded-md transition-all duration-300",
                                isActive ? 'bg-primary/10 border-l-4 border-primary' : 'bg-muted/50',
                                (isPending || process.status !== 'active') && 'opacity-60'
                            )}>
                                <div className='flex justify-between items-center'>
                                    <p className={cn(
                                        "font-semibold text-sm",
                                        isCompleted && "text-muted-foreground line-through",
                                        isActive && "text-primary"
                                    )}>
                                    {isCompleted && <CheckCircle className='inline-block mr-2 h-4 w-4' />}
                                    {stepIndex + 1}. {step}
                                    </p>
                                    {stepIndex === 2 && hasUsedParts && (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Badge variant="secondary" className="flex items-center gap-1 cursor-pointer">
                                                    <Wrench className="h-3 w-3" />
                                                    {process.usedParts?.reduce((acc, p) => acc + p.quantity, 0)}
                                                </Badge>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className="p-2 space-y-2">
                                                    <h4 className="font-semibold">Refacciones Usadas</h4>
                                                    <ul className="list-disc pl-4 text-xs space-y-1">
                                                        {process.usedParts?.map(part => (
                                                            <li key={part.productId}>
                                                                {part.productName} (x{part.quantity})
                                                                <br/>
                                                                <span className="text-muted-foreground">ID: {part.productId}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    <Separator />
                                                    <div className="flex justify-between font-semibold text-xs">
                                                        <span>Coste Total:</span>
                                                        <span>{currencySymbol}{usedPartsCost.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    )}
                                </div>

                                {isActive && process.status === 'active' && (
                                    <div className='mt-2 space-y-2'>
                                    {stepIndex === 2 && ( // Coste de Reparacion
                                        <div className="flex gap-2 items-center">
                                            <Button size="sm" onClick={() => handleCompleteStep(process.id, process.currentStep)}>
                                                Completar Paso <ChevronRight className="ml-2 h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="outline" onClick={() => handleOpenPartsManager(process.id)}>
                                                <Settings2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                    {stepIndex === 3 && ( // Authorization Step
                                        <>
                                        <p className='text-xs text-muted-foreground'>¿El cliente aprueba la reparación?</p>
                                        <div className='flex gap-2'>
                                            <Button size="sm" variant="outline" className='bg-green-100 dark:bg-green-900/50 border-green-400 text-green-700 dark:text-green-300 hover:bg-green-200' onClick={() => handleAuthorization(process.id, true)}>
                                                <CheckCircle className='mr-2 h-4 w-4'/> Sí, Acepta
                                            </Button>
                                            <Button size="sm" variant="outline" className='bg-red-100 dark:bg-red-900/50 border-red-400 text-red-700 dark:text-red-300 hover:bg-red-200' onClick={() => handleAuthorization(process.id, false)}>
                                                <XCircle className='mr-2 h-4 w-4'/> No, Rechaza
                                            </Button>
                                        </div>
                                        </>
                                    )}
                                    {stepIndex !== 2 && stepIndex !== 3 && stepIndex !== 6 && (
                                        <Button size="sm" onClick={() => handleCompleteStep(process.id, process.currentStep)}>
                                            Completar Paso <ChevronRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    )}
                                    {stepIndex === 6 && ( // Terminado Step
                                        <>
                                            {finalizingProcess?.process.id !== process.id ? (
                                                <>
                                                    <p className='text-xs text-muted-foreground'>Indica el estado final:</p>
                                                    <div className='flex gap-2'>
                                                        <Button size="sm" variant="outline" onClick={() => handleFinishProcess(process, true)}>Reparado</Button>
                                                        <Button size="sm" variant="outline" onClick={() => handleFinishProcess(process, false)}>No Reparado</Button>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className='space-y-3'>
                                                    <p className='text-xs text-muted-foreground'>
                                                        Estado final: <span className='font-semibold'>{finalizingProcess.repaired ? 'Reparado' : 'No Reparado'}</span>. 
                                                        Selecciona la ubicación de guardado.
                                                    </p>
                                                    <Select onValueChange={setFinalLocation}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Seleccionar ubicación..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {finishedDeviceLocations.map(loc => (
                                                                <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <div className='flex gap-2'>
                                                        <Button size="sm" onClick={handleConfirmFinish}>Confirmar</Button>
                                                        <Button size="sm" variant="ghost" onClick={() => setFinalizingProcess(null)}>Cancelar</Button>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                    </div>
                                )}
                                
                                {process.status !== 'active' && stepIndex === 6 && (
                                    <div className='mt-2'>
                                        <Badge variant={process.status === 'completed' ? 'secondary' : 'destructive'}>
                                            {process.status === 'completed' ? `Finalizado: Reparado (${process.ticket.location})` : 'Finalizado: No Reparado/Rechazado'}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </CardContent>
                </Card>
            )})}
            {activeProcesses.length === 0 && (
                <div className="w-full flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <p className="font-semibold text-lg">No hay procesos activos.</p>
                    <p>Añade un proceso desde el panel de la derecha.</p>
                </div>
            )}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
        </div>
      </div>
      
      {/* Sidebar for tools */}
      <aside className='flex flex-col items-center gap-4 p-2 border-l bg-background'>
          <Tooltip>
            <TooltipTrigger asChild>
                <Button variant={isRecordingPanelOpen ? "secondary" : "outline"} size="icon" onClick={() => togglePanel('recording')} className="relative">
                    <Video />
                    {isRecording && (
                        <span className='absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-background animate-pulse' />
                    )}
                </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
                <p>Sistema de Grabación</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
                <Button variant={isAddProcessPanelOpen ? "secondary" : "outline"} size="icon" onClick={() => togglePanel('addProcess')}>
                    <ClipboardList />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
                <p>Añadir desde Pendientes</p>
            </TooltipContent>
          </Tooltip>
      </aside>

      {/* Side Panels */}
      <div className={cn(
        "transition-all duration-300 ease-in-out",
        (isRecordingPanelOpen || isAddProcessPanelOpen) ? 'w-[500px]' : 'w-0',
        !(isRecordingPanelOpen || isAddProcessPanelOpen) && 'opacity-0 hidden'
      )}>
        {/* Recording Panel */}
        {isRecordingPanelOpen && (
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'><Video /> Sistema de Grabación</CardTitle>
                    {selectedProcess ? (
                        <CardDescription>Grabando proceso para Orden #{selectedProcess.id}: {selectedProcess.ticket.device}</CardDescription>
                    ) : (
                        <CardDescription>Selecciona un proceso activo para iniciar la grabación.</CardDescription>
                    )}
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className='relative aspect-video bg-muted rounded-lg overflow-hidden'>
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted />
                        {(!selectedProcess || hasCameraPermission === false) && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4">
                                <VideoOff className="h-12 w-12 mb-4"/>
                                <p className="text-center font-semibold">{!selectedProcess ? 'Ningún Proceso Seleccionado' : 'Cámara no disponible'}</p>
                                <p className="text-center text-sm">{!selectedProcess ? 'Selecciona una orden de la izquierda.' : 'Revisa los permisos de tu navegador.'}</p>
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
                        <Select value={selectedCamera} onValueChange={handleCameraChange} disabled={cameras.length === 0 || isRecording || !selectedProcess}>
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
                        <Button onClick={() => {
                            if (videoRef.current) {
                                videoRef.current.muted = !videoRef.current.muted;
                                setIsMuted(videoRef.current.muted);
                            }
                        }} variant="outline" size="icon" disabled={!selectedProcess}>
                            {isMuted ? <MicOff /> : <Mic />}
                        </Button>

                        {!isRecording ? (
                            <Button onClick={startRecording} disabled={!hasCameraPermission || !selectedProcess}>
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
                    <Separator />
                    <div>
                        <h3 className="font-semibold mb-2">Grabación Finalizada</h3>
                        {recordedVideoUrl ? (
                            <div className='space-y-4'>
                                <video src={recordedVideoUrl} controls className="w-full aspect-video rounded-lg" />
                                <Button asChild>
                                    <a href={recordedVideoUrl} download={`reparacion_orden_${selectedProcess?.id || 'video'}.webm`}>
                                        <Download className="mr-2" />
                                        Descargar Video
                                    </a>
                                </Button>
                            </div>
                        ) : (
                            <div className="aspect-video bg-muted/50 rounded-lg flex items-center justify-center text-muted-foreground">
                                <p>El video grabado aparecerá aquí.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        )}
        {/* Add Process Panel */}
        {isAddProcessPanelOpen && (
             <Card className="h-full flex flex-col">
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'><ClipboardList /> Órdenes Pendientes</CardTitle>
                    <CardDescription>Selecciona una orden para añadirla al flujo de trabajo activo.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 p-0">
                    <ScrollArea className="h-full">
                        <div className="space-y-3 p-4">
                            {pendingTickets.length > 0 ? (
                                pendingTickets.map(ticket => (
                                    <div key={ticket.id} className="flex items-center justify-between gap-4 p-3 rounded-md border">
                                        <div>
                                            <p className='font-semibold'>Orden #{ticket.id}</p>
                                            <p className='text-sm text-muted-foreground'>{ticket.device}</p>
                                            <p className='text-xs'>{ticket.customer}</p>
                                        </div>
                                        <Button size="sm" onClick={() => handleAddProcess(ticket)}>
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Añadir
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground py-16">
                                    <p>¡Buen trabajo!</p>
                                    <p>No hay órdenes pendientes.</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        )}
      </div>

    </div>
    </TooltipProvider>
  );
}

    

    
