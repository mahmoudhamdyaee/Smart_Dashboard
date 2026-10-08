"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Play, Video, Music, FileText, Trash2 } from "lucide-react";
import TranscriptModal from "@/components/TranscriptModal";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function RecordingsTable({
  recordings = [],
  loading = false,
  error = null,
  haveParticipants = true,
  showType = false,
  onPlay,
  onDelete,
  downloadRecordingVideo,
  downloadRecordingAudio,
  downloadRecordingTranscript,
}) {
  const t = useTranslations();
  const { canAny } = useCan();
  const [transcriptModalOpen, setTranscriptModalOpen] = useState(false);
  const [transcriptText, setTranscriptText] = useState("");
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  const hasActions = canAny([
    permissions.recordings.view,
    permissions.recordings.download,
    permissions.recordings.delete,
  ]);

  const handleFetchTranscript = async (recordingId) => {
    setTranscriptModalOpen(true);
    setTranscriptLoading(true);
    setTranscriptText("");
    const result = await downloadRecordingTranscript(recordingId);
    if (result) {
      setTranscriptText(result.transcript);
    }
    setTranscriptLoading(false);
  };

  const totalCols =
    (showType ? 1 : 0) +
    1 +
    (haveParticipants ? 2 : 0) +
    2 +
    (hasActions ? 1 : 0);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {/* <TableHead>{t("AllRecordings.table.bookingId")}</TableHead> */}
            {showType && <TableHead>{t("AllRecordings.table.type")}</TableHead>}
            {haveParticipants && (
              <>
                <TableHead>{t("AllRecordings.table.teacher")}</TableHead>
                <TableHead>{t("AllRecordings.table.students")}</TableHead>
              </>
            )}
            <TableHead>{t("AllRecordings.table.date")}</TableHead>
            <TableHead>{t("AllRecordings.table.duration")}</TableHead>
            {hasActions && (
              <TableHead>{t("AllRecordings.table.actions")}</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={totalCols} className="text-center">
                <div className="flex justify-center items-center h-[200px]">
                  <CircularProgress
                    value="50"
                    color="primary"
                    loading
                    size="xs"
                    className="w-8 h-8"
                  />
                </div>
              </TableCell>
            </TableRow>
          ) : error ? (
            <TableRow>
              <TableCell
                colSpan={totalCols}
                className="text-center py-8 text-destructive"
              >
                {error}
              </TableCell>
            </TableRow>
          ) : recordings.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={totalCols}
                className="rtl:last:text-center py-12 text-muted-foreground"
              >
                {showType
                  ? t("AllRecordings.noRecordings")
                  : t("OnlinePackageBookings.view.noRecordings")}
              </TableCell>
            </TableRow>
          ) : (
            recordings.map((item) => (
              <TableRow
                key={item.id}
                className="hover:bg-muted/40 transition-colors"
              >
                {/* <TableCell className="font-medium text-card-foreground/80">
                  #{item.booking_id}
                </TableCell> */}
                {showType && (
                  <TableCell>
                    <Badge color="primary" className="whitespace-nowrap">
                      {item.booking_type === "package_item"
                        ? t("AllRecordings.types.package_item")
                        : item.booking_type === "admin_meeting"
                          ? t("AllRecordings.types.admin_meeting")
                          : t("AllRecordings.types.individual")}
                    </Badge>
                  </TableCell>
                )}
                {haveParticipants && (
                  <>
                    <TableCell className="text-sm font-medium text-card-foreground/80">
                      {item.teacher || "---"}
                    </TableCell>
                    <TableCell className="text-sm text-card-foreground/80">
                      {Array.isArray(item.students) && item.students.length > 0
                        ? item.students.join(" - ")
                        : "---"}
                    </TableCell>
                  </>
                )}
                <TableCell className="text-xs text-card-foreground/80">
                  {item.started_at_human || "---"}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.duration_human || "---"}
                </TableCell>
                {hasActions && (
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Can permission={permissions.recordings.view}>
                        <Button
                          variant={
                            item.status === "completed" ? "default" : "outline"
                          }
                          size="sm"
                          disabled={item.status !== "completed"}
                          onClick={() => onPlay && onPlay(item)}
                          className="flex items-center gap-1 text-xs"
                          title={t("OnlinePackageBookings.view.play")}
                        >
                          <Play className="w-4 h-4" />
                          {t("OnlinePackageBookings.view.play")}
                        </Button>
                      </Can>
                      <Can permission={permissions.recordings.download}>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={item.status !== "completed"}
                          onClick={() =>
                            downloadRecordingVideo &&
                            downloadRecordingVideo(item.id)
                          }
                          className="flex items-center text-xs p-2"
                          title={t("AllRecordings.downloadVideo")}
                        >
                          <Video className="w-4 h-4" />
                        </Button>
                      </Can>
                      <Can permission={permissions.recordings.download}>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={item.status !== "completed"}
                          onClick={() =>
                            downloadRecordingAudio &&
                            downloadRecordingAudio(item.id)
                          }
                          className="flex items-center text-xs p-2"
                          title={t("AllRecordings.downloadAudio")}
                        >
                          <Music className="w-4 h-4" />
                        </Button>
                      </Can>
                      <Can permission={permissions.recordings.download}>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={item.status !== "completed"}
                          onClick={() => handleFetchTranscript(item.id)}
                          className="flex items-center text-xs p-2"
                          title={t("AllRecordings.downloadTranscript")}
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                      </Can>
                      <Can permission={permissions.recordings.delete}>
                        <Button
                          color="destructive"
                          size="sm"
                          onClick={() => onDelete && onDelete(item)}
                          className="flex items-center text-xs p-2"
                          title={t("AdminMeetings.deleteDialog.confirm")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </Can>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <TranscriptModal
        isOpen={transcriptModalOpen}
        onClose={() => setTranscriptModalOpen(false)}
        transcript={transcriptText}
        loading={transcriptLoading}
      />
    </>
  );
}
