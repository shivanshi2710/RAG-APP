"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { urlDataTrainer } from "@/lib/actions/load.actions";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Checkbox } from "@/components/ui/checkbox";

const fileSchema = z.instanceof(File).refine((file) => {
  const allowedExtensions = ["pdf", "doc", "docx", "txt", "csv"];
  const fileExtension = file.name.split(".").pop() || "";
  return allowedExtensions.includes(fileExtension);
});

interface apiResponse {
  data: {
    success: boolean;
    message: string;
  };
}

const urlFormSchema = z.object({
  // url: z.string().url(),
  url: z.string().nonempty({ message: 'URL is required' }).refine(value => {
    const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*(\/?\?[\w=&/%]*?)?$/;
    return urlRegex.test(value);
  }, { message: 'Invalid URL format' }),
  deep_scrap: z.boolean().default(true),
});

const documentFormSchema = z.object({
  file: z.union([fileSchema, z.undefined()]),
});

export function DataLoader() {
  const { toast } = useToast();

  const [url, setUrl] = useState<string>("");
  const [file, setFile] = useState<File | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);

  const urlForm = useForm<z.infer<typeof urlFormSchema>>({
    resolver: zodResolver(urlFormSchema),
    defaultValues: {
      url: "",
      deep_scrap: true,
    },
  });

  const documentForm = useForm<z.infer<typeof documentFormSchema>>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      file: undefined,
    },
  });

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
    setUrl(e.target.value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0]);
  };

  const urlSubmit = async (values: { url: string; deep_scrap: boolean }) => {
    setLoading(true);
    const response = await urlDataTrainer(values);
    if (response.success) {
      toast({
        duration: 2000,
        title: "Scraper",
        description: response.message,
      });
    } else {
      toast({
        duration: 2000,
        variant: "destructive",
        title: "Scraper",
        description: response?.message ||"Something went wrong",
      });
    }
    setLoading(false);
  };

  const documentSubmit = async () => {
    setLoading(true);
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const response: apiResponse = await axios.post(`/mwapi/scraper/document-loader`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (response?.data?.success) {
          toast({
            duration: 2000,
            title: "Scraper",
            description: response?.data?.message,
          });
        } else {
          toast({
            duration: 2000,
            variant: "destructive",
            title: "Scraper",
            description: "Something went wrong",
          });
        }
      } catch (error) {
        console.log(error);
      }
    }
    setLoading(false);
  };

  return (
    <Tabs defaultValue="url" className="w-1/3">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="url">URL Loader</TabsTrigger>
        <TabsTrigger value="document">Document Loader</TabsTrigger>
      </TabsList>
      <TabsContent value="url" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle>URL Loader</CardTitle>
            <CardDescription>
              Enter the URL below to scrape the data from the website.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Form {...urlForm}>
              <form onSubmit={urlForm.handleSubmit(urlSubmit)}>
                <FormField
                  control={urlForm.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="enter the URL"
                          {...urlForm.register("url")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={urlForm.control}
                  name="deep_scrap"
                  render={({ field }) => (
                    <FormItem className="pt-8 items-center">
                      <FormControl>
                        <Checkbox
                          id="deep_scrap"
                          {...urlForm.register("deep_scrap")}
                          defaultChecked
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <label
                        htmlFor="deep_scrap"
                        className="pl-3 text-sm font-medium"
                      >
                        Deep scrape all the URLs
                      </label>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button className="mt-4" type="submit" disabled={loading}>
                  {loading ? "Training in progress....." : "Start Scraping"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="document" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle>Document Loader</CardTitle>
            <CardDescription>
              Upload a document to scrape the data from it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Form {...documentForm}>
              <form onSubmit={documentForm.handleSubmit(documentSubmit)}>
                <FormField
                  control={documentForm.control}
                  name="file"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="file-input">Upload File</FormLabel>
                      <FormControl>
                        <Input
                          id="file-input"
                          multiple
                          placeholder="upload docs,pdf,txt files only"
                          type="file"
                          accept=".pdf,.doc,.docx,.txt,.csv"
                          onChange={handleFileChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button className="mt-4" type="submit" disabled={loading}>
                  {loading ? "Training in progress....." : "Start Scraping"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </TabsContent>
      <Toaster />
    </Tabs>
  );
}