
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { useState } from "react";
import { ScreeningResult } from "@/types";
import React, { Fragment } from "react";

export default function ResultsTable({ results }: { results: ScreeningResult[] }) {
  const [openRow, setOpenRow] = useState<number | null>(null);

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-semibold mb-6">Screening Results</h2>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-96">Batch / Name</TableHead>
              <TableHead>Bad Press</TableHead>
              <TableHead className="text-center">Sources</TableHead>
              <TableHead className="text-center">Recent (5y)</TableHead>
              <TableHead className="text-center">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((r, i) => (
              <Fragment key={`row-${i}`}>
                <TableRow key={i}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>
                    <Badge variant={r.badPress === "Yes" ? "destructive" : r.badPress === "Unclear" ? "secondary" : "default"}>
                      {r.badPress}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{r.sources}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={r.recent5y === "Yes" ? "destructive" : "outline"}>
                      {r.recent5y}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {r.sources > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setOpenRow(openRow === i ? null : i)}
                      >
                        {openRow === i ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        {r.sources} source{r.sources > 1 ? "s" : ""}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>

                {openRow === i && r.details && r.details.length > 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="bg-muted/50">
                      <div className="p-4 space-y-3">
                        {r.details.map((src: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-3 text-sm">
                            <span className="font-medium text-muted-foreground">{idx + 1}.</span>
                            <div className="flex-1">
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline flex items-center gap-1"
                              >
                                {src.title || src.url}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <p className="text-muted-foreground text-xs mt-1">
                                {src.summary} — {src.credibility} credibility — {src.date || "no date"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}