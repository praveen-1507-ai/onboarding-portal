"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import {
  decideExit,
  toggleChecklistItem,
  verifyAssetReturn,
  grantClearance,
} from "@/app/(dashboard)/offboarding/actions";

export default function ExitPanel({
  request,
  employeeName,
  managerName,
  checklist,
  allocations,
  role,
  canDecide,
  summary,
}) {
  const [busy, setBusy] = useState(false);
  const [remarks, setRemarks] = useState("");

  const approved = request.status === "APPROVED";
  const completed = request.status === "COMPLETED";
  const showWork = approved || completed;

  const itItems = checklist.filter((c) => c.team === "IT");
  const hrItems = checklist.filter((c) => c.team === "HR");

  async function run(action, message, onDone) {
    setBusy(true);
    try {
      const result = await action();
      if (result?.error) {
        toast.error(result.error);
      } else {
        if (message) toast.success(message);
        onDone?.();
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleApprove() {
    if (!window.confirm(`Approve the exit request for ${employeeName}?`)) return;
    run(
      () => decideExit(request.id, "APPROVE", remarks),
      "Exit request approved. Checklists created.",
      () => setRemarks("")
    );
  }

  function handleReject() {
    run(
      () => decideExit(request.id, "REJECT", remarks),
      "Exit request rejected",
      () => setRemarks("")
    );
  }

  function handleClearance() {
    if (
      !window.confirm(
        `Grant clearance for ${employeeName}? The employee will be marked as Exited.`
      )
    )
      return;
    run(() => grantClearance(request.id), "Clearance granted. Exit completed.");
  }

  const requirements = [
    {
      label: `IT access removal checklist (${summary.itDone}/${summary.itTotal})`,
      ok: summary.checks.it,
    },
    {
      label:
        summary.pendingReturns === 0
          ? "All company assets returned"
          : `Assets still to be returned (${summary.pendingReturns})`,
      ok: summary.checks.assets,
    },
    {
      label: `HR clearance items (${summary.hrDone}/${summary.hrTotal})`,
      ok: summary.checks.hr,
    },
  ];

  function ChecklistRow({ item, owner }) {
    const canTick = approved && role === owner;
    return (
      <li className="flex items-center gap-3 py-3">
        <input
          type="checkbox"
          className="h-4 w-4"
          checked={item.done}
          disabled={busy || !canTick}
          title={canTick ? "" : `Only ${owner} can tick this item`}
          onChange={() => run(() => toggleChecklistItem(item.id), "Checklist updated")}
        />
        <span
          className={`text-sm ${item.done ? "text-slate-400 line-through" : ""}`}
        >
          {item.item}
        </span>
      </li>
    );
  }

  return (
    <div className="space-y-6">
      {request.status === "REJECTED" && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          This exit request was rejected. The employee remains active. A new
          request can be raised from the Offboarding page.
        </div>
      )}

      {completed && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          Exit completed. HR clearance was granted and the employee is now marked
          as Exited.
        </div>
      )}

      {request.status === "PENDING" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Manager approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {canDecide ? (
              <>
                <div className="space-y-1">
                  <Label htmlFor="remarks">Remarks (required to reject)</Label>
                  <Input
                    id="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add a note for HR"
                  />
                </div>
                <div className="flex gap-2">
                  <Button disabled={busy} onClick={handleApprove}>
                    Approve
                  </Button>
                  <Button variant="outline" disabled={busy} onClick={handleReject}>
                    Reject
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">
                Waiting for {managerName ?? "HR"} to approve or reject this request.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {showWork && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                IT access removal ({summary.itDone}/{summary.itTotal})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {itItems.map((c) => (
                  <ChecklistRow key={c.id} item={c} owner="IT" />
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Company assets</CardTitle>
            </CardHeader>
            <CardContent>
              {allocations.length === 0 && (
                <p className="py-2 text-sm text-slate-500">
                  No assets were allocated to this employee.
                </p>
              )}
              <ul className="divide-y">
                {allocations.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{a.assetType}</p>
                      <p className="text-xs text-slate-500">
                        Serial {a.serialNo} · Allocated {formatDate(a.allocatedOn)}
                      </p>
                    </div>
                    {a.returnedOn ? (
                      <Badge
                        variant="outline"
                        className="border-green-300 bg-green-50 text-green-700"
                      >
                        Returned {formatDate(a.returnedOn)}
                        {a.returnVerified ? " (verified)" : ""}
                      </Badge>
                    ) : approved && (role === "HR" || role === "IT") ? (
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => verifyAssetReturn(request.id, a.id),
                            "Asset return verified"
                          )
                        }
                      >
                        Verify Return
                      </Button>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-amber-300 bg-amber-50 text-amber-700"
                      >
                        Not returned
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
              {approved && role !== "HR" && role !== "IT" && (
                <p className="mt-2 text-xs text-slate-500">
                  Only HR or IT can verify asset returns.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
              <CardTitle className="text-base">
                HR clearance ({summary.hrDone}/{summary.hrTotal})
              </CardTitle>
              {completed ? (
                <Badge
                  variant="outline"
                  className="border-green-300 bg-green-50 text-green-700"
                >
                  Clearance granted
                </Badge>
              ) : role === "HR" ? (
                <Button
                  disabled={busy || !summary.ready}
                  onClick={handleClearance}
                >
                  Grant Clearance
                </Button>
              ) : (
                <p className="text-xs text-slate-500">
                  Only HR can grant clearance
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="divide-y">
                {hrItems.map((c) => (
                  <ChecklistRow key={c.id} item={c} owner="HR" />
                ))}
              </ul>

              <div className="rounded-md border bg-slate-50 p-3">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Required before clearance
                </p>
                <ul className="space-y-1 text-sm">
                  {requirements.map((r) => (
                    <li key={r.label} className="flex items-center gap-2">
                      {r.ok ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400" />
                      )}
                      <span className={r.ok ? "text-slate-900" : "text-slate-500"}>
                        {r.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}