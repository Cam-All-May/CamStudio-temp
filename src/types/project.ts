export interface Band { type:BiquadFilterType; frequency:number; gain:number; q:number; enabled:boolean }
export interface Chain { bypass:boolean; eq:boolean; bands:Band[]; compressor:boolean; threshold:number; ratio:number; attack:number; release:number; knee:number; makeup:number; saturation:boolean; drive:number; delay:boolean; delayTime:number; feedback:number; delayMix:number; reverb:boolean; decay:number; reverbMix:number; order:string[] }
export interface Track { id:string; name:string; role:string; color:string; gain:number; pan:number; mute:boolean; solo:boolean; arm:boolean; chain:Chain }
export interface Clip { id:string; trackId:string; assetId:string; name:string; start:number; offset:number; duration:number; gain:number; fadeIn:number; fadeOut:number; locked:boolean }
export interface MidiNote { id:string; pitch:number; startBeat:number; durationBeats:number; velocity:number; channel:number }
export interface MidiClip { id:string; trackId:string; name:string; start:number; durationBeats:number; notes:MidiNote[]; muted:boolean }
export interface RecordingProvenance { capturedAt:string; timeZone:string; deviceLabel?:string; platform?:string; userAgent?:string; appVersion?:string; sampleRate?:number; channels?:number }
export interface Asset { id:string; name:string; mime:string; size:number; checksum:string; duration:number; sampleRate:number; channels:number; origin:'imported'|'recorded'|'rendered'|'demo'; peaks:number[][]; blob:Blob; provenance?:RecordingProvenance }
export interface Project { format:'cam-studio'; version:1; id:string; name:string; createdAt:string; updatedAt:string; bpm:number; signature:string; sampleRate:number; tracks:Track[]; clips:Clip[]; midiClips?:MidiClip[]; assetIds:string[]; markers:{id:string;name:string;time:number}[]; loop:{enabled:boolean;start:number;end:number}; notes:string; archived:boolean }
export interface Preset { id:string; version:number; name:string; category:string; description:string; chain:Chain; factory:boolean; tags:string[] }
export interface Transfer { id:string; name:string; operation:string; size:number; status:string; detail:string; time:string }
