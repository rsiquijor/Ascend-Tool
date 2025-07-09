import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SimpleChatTest() {
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const testChat = async () => {
    setLoading(true);
    setResult("Testing...");
    
    try {
      console.log("Testing chat API...");
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ message: "Hello" }),
      });
      
      console.log("Response:", response);
      console.log("Status:", response.status);
      console.log("Headers:", [...response.headers.entries()]);
      
      const data = await response.text();
      console.log("Response data:", data);
      
      setResult(`Status: ${response.status}, Data: ${data}`);
    } catch (error) {
      console.error("Error:", error);
      setResult(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded">
      <h3 className="font-bold mb-2">Chat API Test</h3>
      <Button onClick={testChat} disabled={loading}>
        {loading ? "Testing..." : "Test Chat API"}
      </Button>
      <div className="mt-2 text-sm">
        <strong>Result:</strong> {result}
      </div>
    </div>
  );
}