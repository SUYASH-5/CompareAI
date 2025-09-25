"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "../../lib/api";

export default function ComparePanel({ summaries = [], token }) {
  const [selected, setSelected] = useState([]);
  const [budget, setBudget] = useState("");
  const [features, setFeatures] = useState("");

  function toggle(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function compare() {
    if (selected.length < 2) return alert("Select at least 2 summaries");
    const desiredFeatures = features
      ? features.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const body = {
      summaryIds: selected,
      criteria: { budget: budget ? Number(budget) : undefined, desiredFeatures },
    };
    const res = await apiFetch("/summaries/compare", {
      token,
      body,
      method: "POST",
    });
    if (!res) return;

    let msg =
      "Ranking:\n" +
      res.ranking
        .map(
          (r) =>
            `${r.title} — score ${r.score} — price: ${r.price || "N/A"}`
        )
        .join("\n");
    alert(msg);
    console.log("Compare results", res);
  }

  return (
    <Card className="mb-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Compare Products</CardTitle>
        <CardDescription>
          Select at least 2 products, add filters, and let AI rank them for you.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Product Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Select Products</Label>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {summaries.map((s) => (
              <div
                key={s._id}
                className="flex items-center space-x-2 rounded-md border p-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                <Checkbox
                  id={s._id}
                  checked={selected.includes(s._id)}
                  onCheckedChange={() => toggle(s._id)}
                />
                <Label
                  htmlFor={s._id}
                  className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  {s.extracted?.title || s._id}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Filters */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (optional)</Label>
            <Input
              id="budget"
              type="number"
              placeholder="Enter max budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="features">Desired Features</Label>
            <Input
              id="features"
              placeholder="e.g. fast charging, OLED, 16GB RAM"
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
            />
          </div>
        </div>

        <Separator />

        {/* Action */}
        <div className="flex justify-end">
          <Button
            size="lg"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
            onClick={compare}
          >
            Compare (AI Powered)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
