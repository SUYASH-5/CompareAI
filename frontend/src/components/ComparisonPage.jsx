"use client";

import React, { useState, useEffect } from "react";
import SummaryForm from "./CompareComponents/SummaryForm";
import SummaryList from "./CompareComponents/SummaryList";
import ComparePanel from "./CompareComponents/ComparePanel";
import Navbar from "./CompareComponents/Navbar"; 
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
} from "./ui/sidebar";
import {
  IconPlus,
  IconList,
  IconArrowsRightLeft,
  IconSettings,
} from "@tabler/icons-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { apiFetch } from "../lib/api";

// Dummy data
const dummySummaries = [
  {
    _id: "1",
    extracted: { title: "Product A" },
    aiSummary: ["Feature 1", "Feature 2", "Feature 3"],
    createdAt: new Date().toISOString(),
    aiMetadata: { model: "OpenAI GPT-4" },
  },
  {
    _id: "2",
    extracted: { title: "Product B" },
    aiSummary: ["Feature 1", "Feature 2", "Feature 3"],
    createdAt: new Date().toISOString(),
    aiMetadata: { model: "OpenAI GPT-4" },
  },
  {
    _id: "3",
    extracted: { title: "Product C" },
    aiSummary: ["Feature 1", "Feature 2", "Feature 3"],
    createdAt: new Date().toISOString(),
    aiMetadata: { model: "OpenAI GPT-4" },
  },
];

export default function ComparisonPage() {
  const [summaries, setSummaries] = useState(dummySummaries);
  const [activeTab, setActiveTab] = useState("add");
  const [openSheet, setOpenSheet] = useState(false);
  const [user, setUser] = useState(null);
  const usertoken = localStorage.getItem("token");

  useEffect(() => {
  if (openSheet) {
    (async () => {
      try {
        const res = await apiFetch("/auth/getUser", { 
          method: "GET", 
          token: usertoken 
        });
        if (res) setUser(res);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    })();
  }
}, [openSheet, usertoken]);
console.log(user);

  async function handleDeleteUser() {
    if (!confirm("Are you sure you want to delete your account?")) return;
    try {
      await apiFetch("/auth/delete", { method: "DELETE", token:usertoken });
      alert("User deleted. Logging out...");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete user.");
    }
  }

  const handleCreated = (newSummary) => {
    setSummaries((prev) => [...prev, newSummary]);
    setActiveTab("list");
  };

  const handleDeleted = (id) => {
    setSummaries((prev) => prev.filter((s) => s._id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Navbar */}
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar>
          <SidebarBody className="flex flex-col justify-between p-4 mt-14 h-[calc(100vh-64px)]">
            {/* Top links */}
            <div className="flex flex-col gap-2">
              <SidebarLink
                link={{ label: "Add Summary", href: "#", icon: <IconPlus /> }}
                onClick={() => setActiveTab("add")}
              />
              <SidebarLink
                link={{ label: "Summary List", href: "#", icon: <IconList /> }}
                onClick={() => setActiveTab("list")}
              />
              <SidebarLink
                link={{
                  label: "Compare Summaries",
                  href: "#",
                  icon: <IconArrowsRightLeft />,
                }}
                onClick={() => setActiveTab("compare")}
              />
            </div>

            {/* Bottom settings */}
            <div className="mt-auto">
              <SidebarLink
                link={{ label: "Settings", href: "#", icon: <IconSettings /> }}
                onClick={() => setOpenSheet(true)}
              />
            </div>
          </SidebarBody>
        </Sidebar>

        {/* Main content */}
        <main className="flex-1 p-8 mt-16">
          {activeTab === "add" && (
            <SummaryForm token={usertoken} onCreated={handleCreated} />
          )}
          {activeTab === "list" && (
            <SummaryList
              summaries={summaries}
              token={usertoken}
              onDeleted={handleDeleted}
            />
          )}
          {activeTab === "compare" && (
            <ComparePanel summaries={summaries} token={usertoken} />
          )}
        </main>
      </div>

      {/* Settings Sheet */}
      <Sheet open={openSheet} onOpenChange={setOpenSheet}>
        <SheetContent side="right" className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>User Settings</SheetTitle>
            <SheetDescription>
              Manage your account information and preferences.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4 p-5">
            {user ? (
              <>
                <p>
                  <strong>Name:</strong> {user.user.name}
                </p>
                <p>
                  <strong>Email:</strong> {user.user.email}
                </p>
              </>
            ) : (
              <p className="text-gray-500">Loading user data...</p>
            )}
          </div>

          <SheetFooter className="mt-8">
            <Button variant="destructive" onClick={handleDeleteUser}>
              Delete Account
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
