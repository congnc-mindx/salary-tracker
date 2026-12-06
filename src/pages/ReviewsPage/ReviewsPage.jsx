import SectionTabs from "../../components/common/SectionTabs";
import { isRecentReviewSession } from "./pendingReviewsModel";
import {notify} from "../../components/common/feedback";
import Button from "../../components/common/Button";
import useNow from "../../hooks/useNow";
import { useSubjectCatalog } from "./SubjectCatalogContext";
import { subjectLabel } from "./subjectCatalog";
import TemplateGroups from "./components/TemplateGroups";
import SessionReviewsPanel from "./components/SessionReviewsPanel";
import { useState } from "react";
import { toISO, formatDateVN } from "../../utils/date";
import { getCourseTitle } from "../../utils/courseDisplay";
import FinalReviewEditor from "./components/FinalReviewEditor";
import {
  getFinalSession,
  isFinalReviewPending,
  resolveCourseSubject,
} from "./reviewsModel";

export default function ReviewsPage({
  userId,
  onSaveSubjectGroup,
  onSaveSessionTemplate,
  onSaveSessionReview,
  onCompleteSessionReview,
  courses: sourceCourses,
  sessions,
  templates,
  onSaveTemplate,
  onSaveCourse,
}) {
  const catalog = useSubjectCatalog();
  const courses = sourceCourses.map((course) => ({
    ...course,
    subject: resolveCourseSubject(course, catalog),
  }));
  const [completionBusy, setCompletionBusy] = useState(false);
  const [finalLimit, setFinalLimit] = useState(6);
  const [completionError, setCompletionError] = useState("");
  async function completeFinal(course, completed) {
    if (completionBusy) return;
    setCompletionBusy(true);
    setCompletionError("");
    try {
      if (await onSaveCourse({ finalReviewCompleted: completed, finalReviewCompletedAt: completed ? Date.now() : null }, course.id)) {
        notify(completed ? `Đã hoàn thành · ${getCourseTitle(course)}` : "Đã hoàn tác", completed ? {action:async()=>{if(!await onSaveCourse({finalReviewCompleted:false,finalReviewCompletedAt:null},course.id))throw new Error();}} : {});
      } else setCompletionError("Chưa cập nhật được. Hãy thử lại.");
    } catch {
      setCompletionError("Chưa cập nhật được. Hãy thử lại.");
    } finally {
      setCompletionBusy(false);
    }
  }
  const [tab, setTab] = useState("sessions");
  const showCompletedFinal = tab === "completed";
  const [editor, setEditor] = useState(null);
  const now = useNow();
  const today = toISO(new Date(now));
  const ready = courses.filter((course) =>
    isRecentReviewSession(getFinalSession(course, sessions) || {}, course, now) &&
    (showCompletedFinal ? course.finalReviewCompleted : isFinalReviewPending(course, sessions, today)),
  );
  const button =
    "rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white";
  return (
    <section className="space-y-5">
      <SectionTabs label="Nội dung nhận xét" value={tab} onChange={value => {setTab(value);setFinalLimit(6);}} options={[
        {value:'sessions',label:'Theo buổi',description:'Soạn nhận xét cho từng buổi học'},
        {value:'courses',label:'Cuối khoá',description:'Tổng kết và đề xuất cuối khóa'},
        {value:'templates',label:'Mẫu Zalo',description:'Quản lý mẫu nội dung nhận xét'},
        {value:'completed',label:'Hoàn thành',description:'Xem và sao chép lại nhận xét'},
      ]}/>
      {(tab === "sessions" || tab === "completed") && (
        <SessionReviewsPanel
          key={tab}
          showCompleted={showCompletedFinal}
          userId={userId}
          courses={courses}
          sessions={sessions}
          onSaveTemplate={onSaveSessionTemplate}
          onComplete={onCompleteSessionReview}
          onSave={onSaveSessionReview}
        />
      )}
      {tab === "templates" && <TemplateGroups
        userId={userId} templates={templates}
        onSaveSessionTemplate={onSaveSessionTemplate}
        onSaveGroup={onSaveSubjectGroup}
        onFinal={(subject, field) => setEditor({ subject, field })}
      />}
      {(tab === "courses" || tab === "completed") && completionError && <p role="alert" className="text-sm text-red-500">{completionError}</p>}
      {(tab === "courses" || tab === "completed") && (
        <div className="space-y-4">
        {showCompletedFinal && <h2 className="text-lg font-black">Cuối khoá đã hoàn thành · {ready.length} lớp</h2>}
        <div className="grid gap-4 md:grid-cols-3">
          {ready.slice(0, finalLimit).map((course) => (
            <article
              key={course.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-lg font-bold">{getCourseTitle(course)}</h2>

              </div>
              <p className="my-3 text-sm text-slate-500 dark:text-slate-400">
                {subjectLabel(course.subject, catalog) || "Chưa chọn học phần"} ·{" "}
                {course.finalReview ? "Đã lưu nhận xét" : "Chưa lưu nhận xét"}
              </p>
              {getFinalSession(course, sessions) && (
                <p className="mb-3 text-sm">
                  Buổi cuối:{" "}
                  {formatDateVN(getFinalSession(course, sessions).date)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
              <button
                className={button}
                type="button"
                onClick={() => setEditor({ course })}
              >
                {showCompletedFinal ? "Xem nhận xét" : "Soạn nhận xét"}
              </button>
              {!showCompletedFinal && <Button variant="successOutline" disabled={completionBusy} onClick={() => completeFinal(course, true)}>Hoàn thành</Button>}
              </div>
            </article>
          ))}
        </div>
        </div>
      )}
      {(tab === "courses" || tab === "completed") && ready.length > finalLimit && <div className="flex justify-center"><Button onClick={() => setFinalLimit(n => n + 6)}>Xem thêm · {ready.length - finalLimit} lớp</Button></div>}
      {(tab === "courses" || tab === "completed") && !ready.length && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          {showCompletedFinal ? "Chưa có nhận xét cuối khóa đã hoàn thành." : "Không có nhận xét cuối khóa đang chờ."}
        </p>
      )}
      {editor && (
        <FinalReviewEditor
          key={editor.subject || editor.course.id}
          title={
            editor.subject
              ? `Buổi 14 · ${subjectLabel(editor.subject, catalog)}`
              : `Cuối khóa · ${getCourseTitle(editor.course)}`
          }
          isTemplate={Boolean(editor.subject)}
          field={editor.field}
          initialValue={
            editor.subject
              ? templates[editor.subject]
              : editor.course.finalReview || templates[editor.course.subject]
          }
          template={
            editor.course ? templates[editor.course.subject] : undefined
          }
          onClose={() => setEditor(null)}
          onSave={(value) =>
            editor.subject
              ? onSaveTemplate(editor.subject, value)
              : onSaveCourse(
                  {
                    finalReview: {
                      ...value,
                      subject: editor.course.subject || "",
                      savedAt: Date.now(),
                    },
                  },
                  editor.course.id,
                )
          }
        />
      )}
    </section>
  );
}
