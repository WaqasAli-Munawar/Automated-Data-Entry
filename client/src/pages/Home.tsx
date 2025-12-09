import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, Copy, FileText, Play, RefreshCw, Zap, History, X, Upload, File, Loader2, ScanLine } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Dummy Data Source
const SOURCE_DATA = [
  {
    id: "REC-001",
    company: "Acme Corp",
    taxId: "US-987654321",
    address: "123 Innovation Dr, Tech City, CA",
    contact: "John Doe",
    email: "john@acme.com",
    amount: "$12,500.00",
    status: "Pending",
  },
  {
    id: "REC-002",
    company: "Globex Corporation",
    taxId: "US-5550123",
    address: "123 Cypress Creek, Springfield",
    contact: "Hank Scorpio",
    email: "hank@globex.com",
    amount: "$45,000.00",
    status: "Pending",
  },
  {
    id: "REC-003",
    company: "Soylent Corp",
    taxId: "US-9990001",
    address: "456 Industrial Way, New York",
    contact: "Director",
    email: "director@soylent.com",
    amount: "$2,000.00",
    status: "Pending",
  },
];

export default function Home() {
  const [selectedRecord, setSelectedRecord] = useState<typeof SOURCE_DATA[0] | null>(null);
  const [formData, setFormData] = useState({
    companyName: "",
    taxId: "",
    billingAddress: "",
    contactPerson: "",
    emailAddress: "",
    filingAmount: "",
  });
  const [isAutomating, setIsAutomating] = useState(false);
  const [automationStep, setAutomationStep] = useState(0);
  const [completedFields, setCompletedFields] = useState<string[]>([]);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [speed, setSpeed] = useState([1]); // 0 = Slow, 1 = Normal, 2 = Fast
  const [processedRecords, setProcessedRecords] = useState<string[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [filingHistory, setFilingHistory] = useState<typeof SOURCE_DATA>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [batchStartTime, setBatchStartTime] = useState<number>(0);
  
  // Upload State
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "scanning" | "complete">("idle");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);

  // Reset form when a new record is selected
  useEffect(() => {
    if (selectedRecord) {
      setFormData({
        companyName: "",
        taxId: "",
        billingAddress: "",
        contactPerson: "",
        emailAddress: "",
        filingAmount: "",
      });
      setCompletedFields([]);
      setAutomationStep(0);
    }
  }, [selectedRecord]);

  const processRecord = async (record: typeof SOURCE_DATA[0]) => {
    setAutomationStep(0);
    setCompletedFields([]);
    
    // Reset form data visually before starting
    setFormData({
      companyName: "",
      taxId: "",
      billingAddress: "",
      contactPerson: "",
      emailAddress: "",
      filingAmount: "",
    });

    const fields = [
      { key: "companyName", value: record.company, label: "Company Name" },
      { key: "taxId", value: record.taxId, label: "Tax ID" },
      { key: "billingAddress", value: record.address, label: "Billing Address" },
      { key: "contactPerson", value: record.contact, label: "Contact Person" },
      { key: "emailAddress", value: record.email, label: "Email Address" },
      { key: "filingAmount", value: record.amount, label: "Filing Amount" },
    ];

    const speedMultiplier = speed[0] === 0 ? 1.6 : speed[0] === 1 ? 1 : 0.4;
    
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      
      setActiveField(`source-${field.key}`);
      await new Promise((resolve) => setTimeout(resolve, 500 * speedMultiplier));
      
      setAutomationStep(i + 1);
      setActiveField(`target-${field.key}`);
      await new Promise((resolve) => setTimeout(resolve, 300 * speedMultiplier));

      setFormData((prev) => ({ ...prev, [field.key]: field.value }));
      setCompletedFields((prev) => [...prev, field.key]);
      
      await new Promise((resolve) => setTimeout(resolve, 200 * speedMultiplier));
    }

    setActiveField(null);
    setProcessedRecords(prev => [...prev, record.id]);
    setFilingHistory(prev => [record, ...prev]); // Add to history log
    toast.success(`Processed: ${record.company}`);
  };

  const runAutomation = async () => {
    if (!selectedRecord) {
      toast.error("Please select a record first.");
      return;
    }
    setIsAutomating(true);
    await processRecord(selectedRecord);
    setIsAutomating(false);
  };

  const runBatchProcessing = async () => {
    if (uploadedFiles.length === 0) {
      toast.error("Please upload files first.");
      return;
    }

    setIsBatchProcessing(true);
    setIsAutomating(true);
    setProcessedRecords([]); // Reset processed list for new batch run
    setBatchStartTime(Date.now());

    for (let i = 0; i < uploadedFiles.length; i++) {
      setCurrentFileIndex(i);
      const file = uploadedFiles[i];
      const record = extractDataFromFile(file);
      
      setSelectedRecord(record);
      // Small pause between records to let UI settle
      await new Promise(resolve => setTimeout(resolve, 500));
      await processRecord(record);
    }

    setIsAutomating(false);
    setIsBatchProcessing(false);
    setShowSummary(true); // Show summary modal
  };

  const extractDataFromFile = (file: File) => {
    if (file.name.includes("globex")) {
      return SOURCE_DATA.find(r => r.company === "Globex Corporation") || SOURCE_DATA[0];
    } else if (file.name.includes("soylent")) {
      return SOURCE_DATA.find(r => r.company === "Soylent Corp") || SOURCE_DATA[0];
    } else if (file.name.includes("acme")) {
      return SOURCE_DATA.find(r => r.company === "Acme Corp") || SOURCE_DATA[0];
    } else {
      // Default fallback for unknown files
      return {
        ...SOURCE_DATA[0],
        id: `UNK-${Math.floor(Math.random() * 1000)}`,
        company: "Unknown Company",
        status: "Pending"
      };
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    setUploadedFiles(fileList);
    setUploadedFileName(fileList[0].name);
    setUploadStatus("uploading");

    // Simulate Upload
    await new Promise(resolve => setTimeout(resolve, 1500));
    setUploadStatus("scanning");

    // Simulate OCR Scanning
    for (let i = 0; i <= 100; i += 10) {
      setScanProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Set initial record for preview
    const firstRecord = extractDataFromFile(fileList[0]);
    setSelectedRecord(firstRecord);
    setUploadStatus("complete");
    
    toast.success(`${fileList.length} document(s) scanned and ready for processing!`);
  };

  const resetUpload = () => {
    setUploadStatus("idle");
    setUploadedFiles([]);
    setCurrentFileIndex(0);
    setUploadedFileName(null);
    setSelectedRecord(null);
    setScanProgress(0);
    setFormData({
      companyName: "",
      taxId: "",
      billingAddress: "",
      contactPerson: "",
      emailAddress: "",
      filingAmount: "",
    });
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <img 
              src="/images/aithentic-logo.jpeg" 
              alt="AITHENTIC Logo" 
              className="h-12 w-auto object-contain mix-blend-multiply" 
            />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">Agentic Data Processing Demo</span>
            <Button variant="outline" size="sm" className="font-bold border-2" onClick={() => window.location.reload()}>
              <RefreshCw className="mr-2 h-4 w-4" /> Reset Demo
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 md:py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase">
            Automated <span className="text-primary">Data Entry</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the power of agentic workflows. Select a source record and watch as our AI agent intelligently maps and populates the target filing system.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Source Data / Upload */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <div className="flex items-center gap-3">
                <img src="/images/source-doc.png" alt="Source" className="h-8 w-8 object-contain" />
                <h2 className="text-2xl font-bold tracking-tight">Source Document</h2>
              </div>
              <div className="bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">PDF Upload</div>
            </div>
            
            <div className="space-y-4">
              {uploadStatus === "idle" && (
                <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-12 text-center hover:bg-muted/10 transition-colors relative">
                  <input 
                    type="file" 
                    accept=".pdf" 
                    multiple
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileUpload}
                  />
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">Upload Filing Document</h3>
                      <p className="text-sm text-muted-foreground">Drag & drop or click to browse (PDF only)</p>
                    </div>
                  </div>
                </div>
              )}

              {(uploadStatus === "uploading" || uploadStatus === "scanning") && (
                <Card className="border-2 shadow-none">
                  <CardContent className="p-8 flex flex-col items-center text-center space-y-6">
                    <div className="relative">
                      <File className="h-16 w-16 text-primary animate-pulse" />
                      {uploadStatus === "scanning" && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <ScanLine className="h-16 w-16 text-primary animate-ping opacity-20" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 w-full max-w-xs">
                      <h3 className="font-bold text-lg">
                        {uploadStatus === "uploading" ? "Uploading Document..." : "Scanning & Extracting Data..."}
                      </h3>
                      <p className="text-sm text-muted-foreground font-mono">{uploadedFileName}</p>
                      {uploadStatus === "scanning" && (
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-200" 
                            style={{ width: `${scanProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Queue View for Batch or Single Complete */}
              {(uploadedFiles.length > 0 && uploadStatus !== "uploading" && uploadStatus !== "scanning") && (
                <div className="relative animate-in fade-in zoom-in-95 duration-500">
                  <div className="absolute -top-3 -right-3 z-10">
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="h-8 w-8 rounded-full shadow-md"
                      onClick={resetUpload}
                      disabled={isAutomating}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className={cn(
                    "group relative border-2 p-6 border-primary bg-primary/5 shadow-md"
                  )}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-red-100 p-2 rounded">
                          <FileText className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">
                            {uploadedFiles.length > 1 ? "Invoice Queue" : uploadedFiles[0]?.name}
                          </h3>
                          <p className="text-xs text-green-600 font-bold uppercase flex items-center gap-1">
                            <Check className="h-3 w-3" /> {uploadedFiles.length > 1 ? "Ready for Batch" : "OCR Extraction Complete"}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <Separator className="my-4 bg-primary/20" />

                    {uploadedFiles.length > 1 ? (
                      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                        {uploadedFiles.map((file, idx) => (
                          <div key={idx} className={cn(
                            "flex items-center justify-between p-2 rounded border text-sm",
                            idx === currentFileIndex && isAutomating ? "bg-primary/10 border-primary" : "bg-background border-border"
                          )}>
                            <div className="flex items-center gap-2 overflow-hidden">
                              <span className="text-xs font-bold text-muted-foreground w-6">{idx + 1}.</span>
                              <span className="truncate max-w-[180px]">{file.name}</span>
                            </div>
                            {processedRecords.includes(extractDataFromFile(file).id) ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : idx === currentFileIndex && isAutomating ? (
                              <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            ) : (
                              <span className="text-xs text-muted-foreground">Pending</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : selectedRecord ? (
                      <div className="grid grid-cols-2 gap-y-3 text-sm">
                        <div className="text-muted-foreground">Company</div>
                        <div className={cn(
                          "font-bold transition-colors duration-300",
                          activeField === "source-companyName" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.company}</div>

                        <div className="text-muted-foreground">Tax ID</div>
                        <div className={cn(
                          "font-medium font-mono transition-colors duration-300",
                          activeField === "source-taxId" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.taxId}</div>
                        
                        <div className="text-muted-foreground">Address</div>
                        <div className={cn(
                          "font-medium truncate transition-colors duration-300",
                          activeField === "source-billingAddress" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.address}</div>

                        <div className="text-muted-foreground">Contact</div>
                        <div className={cn(
                          "font-medium transition-colors duration-300",
                          activeField === "source-contactPerson" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.contact}</div>

                        <div className="text-muted-foreground">Email</div>
                        <div className={cn(
                          "font-medium truncate transition-colors duration-300",
                          activeField === "source-emailAddress" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.email}</div>
                        
                        <div className="text-muted-foreground">Amount</div>
                        <div className={cn(
                          "font-bold transition-colors duration-300",
                          activeField === "source-filingAmount" ? "text-primary bg-primary/10 px-1 -mx-1" : ""
                        )}>{selectedRecord.amount}</div>
                      </div>
                    ) : null}

                    {/* Visual indicator for "Copy Source" */}
                    <div className={cn(
                      "absolute -right-3 top-1/2 -translate-y-1/2 z-10 transition-opacity duration-300",
                      "opacity-100"
                    )}>
                      <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-xl">
                        <ArrowRight className={cn("h-5 w-5", isAutomating ? "animate-pulse" : "")} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-muted/50 p-6 border border-border mt-8">


              <h4 className="font-bold text-sm uppercase tracking-wider mb-2 text-muted-foreground">Instructions</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Wait for the AI to scan and extract the data.</li>
                <li>Click <span className="font-bold text-primary">"Run Automation"</span> to populate the filing form.</li>
              </ol>
            </div>
          </div>

          {/* Middle Column: Action / Status (Hidden on mobile, visible on desktop) */}
          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center h-full pt-20">
            <div className="h-full w-px bg-border relative">
              {isAutomating && (
                <div 
                  className="absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rounded-full animate-ping"
                  style={{ top: `${(automationStep / 6) * 100}%` }}
                />
              )}
            </div>
          </div>

          {/* Right Column: Target Form */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-primary pb-2">
              <div className="flex items-center gap-3">
                <img src="/images/target-form.png" alt="Target" className="h-8 w-8 object-contain" />
                <h2 className="text-2xl font-bold tracking-tight">Target System</h2>
              </div>
              <div className="bg-primary text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">Active Form</div>
            </div>

            <Card className="border-2 shadow-none rounded-none">
              <CardHeader className="bg-muted/30 border-b border-border pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold uppercase tracking-wide">New Filing Entry</CardTitle>
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500 border border-red-600"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-500 border border-yellow-600"></div>
                    <div className="h-3 w-3 rounded-full bg-green-500 border border-green-600"></div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                
                {/* Form Fields */}
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="companyName" className="uppercase text-xs font-bold text-muted-foreground">Company Name</Label>
                    <div className="relative">
                      <Input 
                        id="companyName" 
                        value={formData.companyName} 
                        readOnly 
                        className={cn(
                          "font-medium transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                          activeField === "target-companyName" ? "border-primary ring-2 ring-primary/20" : "",
                          completedFields.includes("companyName") ? "bg-primary/5 border-primary" : ""
                        )}
                      />
                      {completedFields.includes("companyName") && (
                        <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="taxId" className="uppercase text-xs font-bold text-muted-foreground">Tax ID</Label>
                      <div className="relative">
                        <Input 
                          id="taxId" 
                          value={formData.taxId} 
                          readOnly 
                          className={cn(
                            "font-mono transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                            activeField === "target-taxId" ? "border-primary ring-2 ring-primary/20" : "",
                            completedFields.includes("taxId") ? "bg-primary/5 border-primary" : ""
                          )}
                        />
                         {completedFields.includes("taxId") && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="filingAmount" className="uppercase text-xs font-bold text-muted-foreground">Filing Amount</Label>
                      <div className="relative">
                        <Input 
                          id="filingAmount" 
                          value={formData.filingAmount} 
                          readOnly 
                          className={cn(
                            "font-bold text-right transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                            activeField === "target-filingAmount" ? "border-primary ring-2 ring-primary/20" : "",
                            completedFields.includes("filingAmount") ? "bg-primary/5 border-primary" : ""
                          )}
                        />
                         {completedFields.includes("filingAmount") && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="billingAddress" className="uppercase text-xs font-bold text-muted-foreground">Billing Address</Label>
                    <div className="relative">
                      <Input 
                        id="billingAddress" 
                        value={formData.billingAddress} 
                        readOnly 
                        className={cn(
                          "transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                          activeField === "target-billingAddress" ? "border-primary ring-2 ring-primary/20" : "",
                          completedFields.includes("billingAddress") ? "bg-primary/5 border-primary" : ""
                        )}
                      />
                       {completedFields.includes("billingAddress") && (
                        <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="contactPerson" className="uppercase text-xs font-bold text-muted-foreground">Contact Person</Label>
                      <div className="relative">
                        <Input 
                          id="contactPerson" 
                          value={formData.contactPerson} 
                          readOnly 
                          className={cn(
                            "transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                            activeField === "target-contactPerson" ? "border-primary ring-2 ring-primary/20" : "",
                            completedFields.includes("contactPerson") ? "bg-primary/5 border-primary" : ""
                          )}
                        />
                         {completedFields.includes("contactPerson") && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="emailAddress" className="uppercase text-xs font-bold text-muted-foreground">Email Address</Label>
                      <div className="relative">
                        <Input 
                          id="emailAddress" 
                          value={formData.emailAddress} 
                          readOnly 
                          className={cn(
                            "transition-all duration-300 border-2 focus-visible:ring-0 focus-visible:border-primary rounded-none",
                            activeField === "target-emailAddress" ? "border-primary ring-2 ring-primary/20" : "",
                            completedFields.includes("emailAddress") ? "bg-primary/5 border-primary" : ""
                          )}
                        />
                         {completedFields.includes("emailAddress") && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Speed Control */}
                <div className="mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <Zap className="h-3 w-3" /> Processing Speed
                    </Label>
                    <span className="text-xs font-mono font-bold">
                      {speed[0] === 0 ? "SLOW" : speed[0] === 1 ? "NORMAL" : "FAST"}
                    </span>
                  </div>
                  <Slider
                    value={speed}
                    onValueChange={setSpeed}
                    max={2}
                    step={1}
                    className="cursor-pointer"
                  />
                </div>                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    className="h-14 text-lg font-bold uppercase tracking-wider rounded-none shadow-none border-2 border-transparent hover:border-primary/20"
                    size="lg"
                    onClick={runAutomation}
                    disabled={!selectedRecord || isAutomating || isBatchProcessing}
                  >
                    {isAutomating && !isBatchProcessing ? (
                      <>
                        <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-5 w-5 fill-current" />
                        Run Single
                      </>
                    )}
                  </Button>

                  <Button 
                    className="h-14 text-lg font-bold uppercase tracking-wider rounded-none shadow-none border-2 border-primary bg-background text-primary hover:bg-primary hover:text-primary-foreground"
                    size="lg"
                    onClick={runBatchProcessing}
                    disabled={isAutomating}
                  >
                    {isBatchProcessing ? (
                      <>
                        <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                        Batching...
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-5 w-5" />
                        Batch All
                      </>
                    )}
                  </Button>
                </div>

              </CardContent>
            </Card>

            {/* History Log */}
            {filingHistory.length > 0 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between border-b-2 border-muted pb-2">
                  <div className="flex items-center gap-2">
                    <History className="h-5 w-5 text-muted-foreground" />
                    <h3 className="text-lg font-bold tracking-tight uppercase">Session History</h3>
                  </div>
                  <div className="text-xs font-mono text-muted-foreground">{filingHistory.length} RECORDS FILED</div>
                </div>
                
                <div className="border-2 border-border bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-b-2 border-border">
                        <TableHead className="w-[100px] font-bold text-xs uppercase">ID</TableHead>
                        <TableHead className="font-bold text-xs uppercase">Company</TableHead>
                        <TableHead className="font-bold text-xs uppercase text-right">Amount</TableHead>
                        <TableHead className="w-[100px] font-bold text-xs uppercase text-center">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filingHistory.map((record, index) => (
                        <TableRow key={`${record.id}-${index}`} className="hover:bg-muted/50 border-border">
                          <TableCell className="font-mono text-xs">{record.id}</TableCell>
                          <TableCell className="font-medium">{record.company}</TableCell>
                          <TableCell className="text-right font-mono">{record.amount}</TableCell>
                          <TableCell className="text-center">
                            <span className="inline-flex items-center rounded-full border border-green-600 bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                              Filed
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Batch Summary Modal */}
      <Dialog open={showSummary} onOpenChange={setShowSummary}>
        <DialogContent className="sm:max-w-md border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
              <Check className="h-6 w-6 text-green-600" />
              Batch Complete
            </DialogTitle>
            <DialogDescription className="text-base">
              Successfully processed {SOURCE_DATA.length} records.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="border-2 border-border p-4 bg-muted/20">
                <div className="text-xs font-bold uppercase text-muted-foreground mb-1">Total Records</div>
                <div className="text-3xl font-black">{SOURCE_DATA.length}</div>
              </div>
              <div className="border-2 border-border p-4 bg-muted/20">
                <div className="text-xs font-bold uppercase text-muted-foreground mb-1">Time Taken</div>
                <div className="text-3xl font-black">
                  {((Date.now() - batchStartTime) / 1000).toFixed(1)}s
                </div>
              </div>
            </div>
            
            <div className="border-2 border-border p-4 bg-green-50 border-green-200">
              <div className="flex items-center gap-2 text-green-800 font-bold mb-2">
                <Check className="h-4 w-4" /> All validations passed
              </div>
              <p className="text-sm text-green-700">
                All records have been successfully mapped and filed to the target system. A confirmation email has been sent to the administrator.
              </p>
            </div>
          </div>

          <DialogFooter className="sm:justify-start">
            <Button 
              type="button" 
              className="w-full font-bold uppercase tracking-wider border-2 border-transparent"
              onClick={() => setShowSummary(false)}
            >
              Close Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
