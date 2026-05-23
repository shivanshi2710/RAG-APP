/**
 * Author: Kinjal Chowdhury
 * Date: 12-June-2024
 */
/**
 * ChatForm component for uploading files and submitting form data.
 */
"use client"
import { zodResolver } from "@hookform/resolvers/zod"
import { set, useForm } from "react-hook-form"
import { z } from "zod"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { dataTrainerHealthCheck, urlDataTrainer } from "@/lib/actions/load.actions"
import { useToast } from "@/components/ui/use-toast"
import { Toaster } from "@/components/ui/toaster"

// Define the form schema using Zod
const formSchema = z.object({
  file: z.instanceof(FileList)
    .refine(files => files.length > 0, 'At least one file is required.')
    .refine(files => {
      // Check if the first file exists and has a valid MIME type
      const firstFile = files[0];
      if (!firstFile) return false;

      // List of allowed MIME types for docs, PDFs, and TXT files
      const allowedMimeTypes = [
        'application/pdf', // PDF
        'text/plain', // TXT
        'application/msword', // DOC
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
      ];

      return allowedMimeTypes.includes(firstFile.type);
    }, 'Only PDF, DOC, DOCX, and TXT files are accepted.'),
  url: z.string().url()
})

export function ChatForm() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [previewFiles,setPreviewFiles] = useState<string[]>([]);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      file:undefined,
      url: "",
    },
  })
  const filesFormats = [".doc", ".docx", "application/pdf","text/plain","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

  /**
   * Event handler for file input change.
   * Handles file validation and preview generation.
   * @param event - The change event from the file input.
   */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const fileUrls = Array.from(event.target.files).map((file) => {
        // Check if the file format is allowed
        if (!filesFormats.includes(file.type)) {
          console.log("You can only upload pdf and doc files.");
          return null;
        }

        // Create a URL for the file for preview purposes
        const url = URL.createObjectURL(file);
        setPreviewFiles(prev => [...prev, url]);

        // Return the file for inclusion in the form data
        return file;
      }).filter(Boolean); 
      console.log(previewFiles);
      // Assuming you want to send the FileList object to the server
      // You might need to adjust this part based on your server's expectations
      // register('files')(event.target.files);
    }
  };

  /**
   * Submits the form data to train the URL.
   * @param values - The form values containing the file and URL.
   */
  const trainUrl = async(values: {file:FileList,url: string}) => {
    setLoading(true)
    const response = await urlDataTrainer(values.file,values.url)
    if(response){
      setLoading(false)
    }
  }

  /**
   * Submits the form data.
   * @param values - The form values.
   */
  async function onSubmit(values: z.infer<typeof formSchema>) {
    await trainUrl(values)
  }

  /**
   * Performs a health check.
   */
  const healthCheck = async() => {
    const response = await dataTrainerHealthCheck()
    if(response.success){
      toast({
        duration: 2000,
        title: "Health Check",
        description: response.message,
      })
    } else {
      toast({
        duration: 2000,
        variant: "destructive",
        title: "Health Check",
        description: "Something went wrong",
      })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 w-[30%]">
        <FormField
          control={form.control}
          name="file"
          render={({ field }) => (
            <FormItem>
              <FormLabel htmlFor="file-input">Upload File</FormLabel>
              <FormControl className="w-[40rem]">
                <Input
                  id="file-input"
                  multiple
                  placeholder="upload docs,pdf,txt files only"
                  type="file"
                  {...form.register('file')}
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleChange}
                />
              </FormControl>
              <FormDescription>
                upload the file you want to use for training the bot.
              </FormDescription>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>url</FormLabel>
              <FormControl>
                <Input placeholder="enter the url" {...field} />
              </FormControl>
              <FormDescription>
                This url will be scraped
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Toaster />
        <Button type="submit" disabled={loading}>Submit</Button>
        <Button type="button" className="ml-4" onClick={healthCheck}>Health Check</Button>
        {loading && <p>Training....</p>}
      </form>
    </Form>
  )
}