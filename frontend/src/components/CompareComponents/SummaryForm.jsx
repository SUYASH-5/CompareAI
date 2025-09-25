"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { apiFetch } from "../../lib/api";

export default function SummaryForm({ token, onCreated }) {
  const [inputType, setInputType] = useState("text");
  const [input, setInput] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!input.trim()) {
      alert("Please enter the input to summarize.");
      return;
    }

    setLoading(true);
    try {
      const body = { inputType, input, sourceUrl };
      const res = await apiFetch("/summaries", { body, method: "POST", token });
      if (res) {
        alert("Summary created successfully!");
        setInput("");
        setSourceUrl("");
        onCreated && onCreated(res);
      }
    } catch (err) {
      console.error(err);
      alert("Error creating summary.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full md:w-3/4 lg:w-2/3 mx-auto shadow-lg border border-gray-200 dark:border-gray-700">
      <CardContent className="space-y-4">
        <CardTitle className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">
          Create Summary
        </CardTitle>

        <form onSubmit={submit} className="space-y-4">
          <span className="flex flex-row md:gap-4 justify-center">
          <div className="flex flex-col md:flex-row md:items-center md:gap-4">
            <Label htmlFor="inputType" className="mb-1 md:mb-0">
              Input Type
            </Label>
            <select
              id="inputType"
              value={inputType}
              onChange={(e) => setInputType(e.target.value)}
              className="w-full  rounded-md border px-3 py-2 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="text">Text</option>
              <option value="html">HTML</option>
              <option value="json">JSON</option>
            </select>
          </div>

          {/* Source URL */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-4">
            <Label htmlFor="sourceUrl" className="mb-1 md:mb-0">
              Source URL (Optional)
            </Label>
            <Input
              id="sourceUrl"
              placeholder="https://example.com/product"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full md:w-3/3"
            />
          </div>
          </span>

          {/* Textarea for input */}
          <div className="flex flex-col md:gap-5">
            <Label htmlFor="input">Content to Summarize</Label>
            <textarea
              id="input"
              placeholder='Paste product JSON or description here. Example: {"title":"Acer Laptop","price":499.99,"description":"..."}'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              className="w-full rounded-md border px-3 py-2 resize-none dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-4">
            <Button type="submit" className="w-full md:w-auto" disabled={loading}>
              {loading ? "Summarizing..." : "Summarize"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => {
                setInput("");
                setSourceUrl("");
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
