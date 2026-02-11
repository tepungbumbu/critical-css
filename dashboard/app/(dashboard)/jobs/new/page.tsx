"use client";

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Server, Folder, FileCode, ArrowRight, ArrowLeft, Plus, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { Button, Card, Input, cn } from '@/components/ui/index';
import { createJob } from '@/lib/api';
import { useRouter } from 'next/navigation';

const jobSchema = z.object({
  source: z.string().nonempty("Source is required"),
  type: z.enum(['remote', 'localhost', 'static', 'file']),
  options: z.object({
    viewports: z.array(z.object({
      width: z.number().min(320),
      height: z.number().min(480),
      mobile: z.boolean().optional()
    })).min(1),
    timeout: z.number().min(0),
    minify: z.boolean(),
  })
});

type JobFormValues = z.infer<typeof jobSchema>;

export default function JobCreationWizard() {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdJobId, setCreatedJobId] = useState<string | null>(null);

  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      type: 'remote',
      source: '',
      options: {
        viewports: [{ width: 375, height: 812, mobile: true }],
        timeout: 30000,
        minify: true
      }
    }
  });


  const { fields, append, remove } = useFieldArray({ control, name: "options.viewports" });
  const selectedType = watch('type');

  const onSubmit = async (data: JobFormValues) => {
    setIsSubmitting(true);
    try {
      console.log('Submitting job:', data);
      const job = await createJob(data.source, data.type, data.options as any);
      console.log('Job created:', job);
      // Redirect to job tracking page
      router.push(`/jobs/${job.id}`);
    } catch (error) {
      console.error('Failed to create job:', error);
      alert('Error creating job. Is the API server running?');
      setIsSubmitting(false);
    }
  };


  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));


  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Select Input Source</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'remote', icon: Globe, label: 'Public URL', desc: 'Direct HTTP/HTTPS address' },
                { id: 'localhost', icon: Server, label: 'Localhost', desc: 'Running on custom port' },
                { id: 'static', icon: Folder, label: 'Static Folder', desc: 'Local directory of files' },
                { id: 'file', icon: FileCode, label: 'File Protocol', desc: 'Direct filesystem access' },
              ].map((item) => (
                <label 
                  key={item.id}
                  className={cn(
                    "flex flex-col items-center p-6 border-2 rounded-xl cursor-pointer transition-all hover:bg-slate-50",
                    selectedType === item.id ? "border-enterprise-500 bg-enterprise-50" : "border-slate-200"
                  )}
                >
                  <input type="radio" value={item.id} {...register('type')} className="sr-only" />
                  <item.icon className={cn("w-8 h-8 mb-3", selectedType === item.id ? "text-enterprise-600" : "text-slate-400")} />
                  <span className="font-medium">{item.label}</span>
                  <span className="text-xs text-slate-500 mt-1 text-center">{item.desc}</span>
                </label>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Configure Input</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {selectedType === 'remote' ? 'Target URL' : 'Target Path'}
              </label>
              <Input 
                {...register('source')} 
                placeholder={selectedType === 'remote' ? 'https://example.com' : '/path/to/project'}
              />
              {errors.source && <p className="text-xs text-red-500">{errors.source.message}</p>}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Define Viewports</h2>
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-4 items-end">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Width (px)</label>
                    <Input type="number" {...register(`options.viewports.${index}.width` as const, { valueAsNumber: true })} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Height (px)</label>
                    <Input type="number" {...register(`options.viewports.${index}.height` as const, { valueAsNumber: true })} />
                  </div>
                  <Button type="button" variant="ghost" className="text-red-500" onClick={() => remove(index)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="secondary" onClick={() => append({ width: 1440, height: 900, mobile: false })}>
                <Plus className="w-4 h-4 mr-2" /> Add Viewport
              </Button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Output Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Minify CSS</p>
                  <p className="text-xs text-slate-500">Compress the resulting critical styles</p>
                </div>
                <input type="checkbox" {...register('options.minify')} className="h-5 w-5 text-enterprise-600 rounded" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Timeout (ms)</label>
                <Input type="number" {...register('options.timeout', { valueAsNumber: true })} />
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-center">Summary & Confirmation</h2>
            <Card className="p-6 bg-slate-50 space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Source</span>
                <span className="font-medium uppercase">{selectedType}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Target</span>
                <span className="font-mono text-xs">{watch('source') || 'Not specified'}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Viewports</span>
                <span className="font-medium">{fields.length} Configured</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Optimization</span>
                <span className="font-medium">{watch('options.minify') ? 'Minified' : 'Raw'}</span>
              </div>
            </Card>
          </div>
        );
      case 6:
        return (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold">Job Initiated</h2>
                <p className="text-slate-500 text-center max-w-sm">
                    The extraction engine has received your request and is preparing the browser environment.
                </p>
                <Button variant="primary" onClick={() => router.push(`/jobs/${createdJobId}`)}>View Current Progress</Button>
            </div>
        )
      default:
        return null;
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <div className="mb-8 flex justify-between items-center px-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
              step >= i ? "bg-enterprise-600 text-white" : "bg-slate-200 text-slate-500"
            )}>
              {i}
            </div>
            {i < 5 && <div className={cn("w-12 h-0.5 mx-2", step > i ? "bg-enterprise-600" : "bg-slate-200")} />}
          </div>
        ))}
      </div>

      <Card className="p-8 min-h-[400px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>

          {step < 6 && (
            <div className="flex justify-between mt-12 pt-6 border-t">
                {step > 1 ? (
                    <Button type="button" variant="secondary" onClick={prevStep}>
                        <ArrowLeft className="w-4 h-4 mr-2" /> Back
                    </Button>
                ) : <div />}
                
                {step < 5 ? (
                    <Button type="button" variant="primary" onClick={nextStep}>
                        Next <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                ) : (
                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                        {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</> : 'Start Extraction'}
                    </Button>
                )}
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}
