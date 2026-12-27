import {claimNotificationVisit} from "../../utils/notificationVisit";
import {subscribeMoneyVisibility, getMoneyHidden, toggleMoneyVisibility} from "../../utils/displayFormat";
import RelativeWeekBadge from "../common/RelativeWeekBadge";
import { useState, useEffect, useSyncExternalStore } from "react";
import { EllipsisVertical, CalendarCheck, Eye, EyeOff, Bell, LoaderCircle, LogOut, Moon, Plus, Sun } from "lucide-react";
import MonthSwitcher from "../MonthSwitcher/MonthSwitcher";
import ModalShell from "../common/ModalShell";
import { currentMonthISO } from "../../utils/date";

const milestoneColors = {
  5: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  9: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  14: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

function formatDate(date) {
  const [year, month, day] = String(date || "").split("-");
  return year && month && day ? `${day}/${month}/${year}` : "";
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="relative inline-flex shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 text-slate-600 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}

export default function PageHeader({
  userId,
  title,
  subtitle,
  showMonth = false,
  selectedMonth,
  setSelectedMonth,
  actionLabel,
  onAction,
  isDark,
  toggleTheme,
  notifications = [],
  onOpenNotification,
  onSignOut,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const moneyHidden = useSyncExternalStore(subscribeMoneyVisibility, getMoneyHidden);
  useEffect(() => {
    function checkVisit() {
      if (document.visibilityState !== 'hidden' && notifications.length && claimNotificationVisit(userId)) setShowNotifications(true);
    }
    checkVisit();
    window.addEventListener('focus', checkVisit);
    document.addEventListener('visibilitychange', checkVisit);
    return () => { window.removeEventListener('focus', checkVisit); document.removeEventListener('visibilitychange', checkVisit); };
  }, [userId, notifications.length]);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  function openLogout() {
    setShowNotifications(false);
    setLogoutError("");
    setShowLogout(true);
  }

  function closeLogout() {
    if (isSigningOut) return;
    setShowLogout(false);
  }

  async function confirmLogout() {
    if (isSigningOut || !onSignOut) return;

    setIsSigningOut(true);
    setLogoutError("");

    try {
      await onSignOut();
      // LoginPage sẽ tự hiển thị lại form khi Firebase đăng xuất.
    } catch {
      setLogoutError("Chưa đăng xuất được. Bạn vui lòng thử lại.");
      setIsSigningOut(false);
    }
  }

  const notificationItems = Array.isArray(notifications) ? notifications : [];

  const hasAction = Boolean(actionLabel && onAction);
  const currentMonth = currentMonthISO();

  return (
    <>
      <header className="mx-heading mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:flex-wrap xl:items-center">
        <div className="min-w-0 xl:flex-1">
          <h1 className="text-2xl 2xl:text-3xl font-black text-slate-950 dark:text-slate-100">
            <span className="phone-full">{title}</span>
            <span className="phone-title">{({"Thống kê thu nhập":"Thống kê","Lớp học của tôi":"Lớp học"})[title] || title}</span>
          </h1>

          {subtitle && (
            <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        <div className="mx-controls flex shrink-0 flex-wrap items-center gap-2">
          {showMonth && (
            <>
              <MonthSwitcher
                month={selectedMonth}
                setMonth={setSelectedMonth}
              />

              <button
                type="button"
                aria-label="Tháng này" title="Tháng này" onClick={() => setSelectedMonth(currentMonth)}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-black text-slate-600 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <CalendarCheck size={19} className="sm:hidden" /><span className="hidden sm:inline">Tháng này</span>
              </button>
            </>
          )}

          {hasAction && (
            <button
              type="button"
              onClick={onAction}
              className="mx-primary flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 py-3 font-black text-white shadow-lg shadow-brand-200 transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:shadow-none dark:focus-visible:ring-offset-slate-950"
            >
              <Plus size={19} aria-hidden="true" />
              {actionLabel}
            </button>
          )}

          <div className="mx-tools flex gap-2">
          <IconButton label={moneyHidden ? 'Hiện số tiền' : 'Ẩn số tiền khi giới thiệu web'} onClick={toggleMoneyVisibility}>
            {moneyHidden ? <EyeOff size={20} className="text-violet-500" /> : <Eye size={20} />}
          </IconButton>
          <IconButton
            label={`Thông báo: ${notificationItems.length} lịch sắp tới`}
            onClick={() => setShowNotifications(true)}
          >
            <Bell size={20} aria-hidden="true" />

            {notificationItems.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white ring-2 ring-[#f5f8fc] dark:ring-slate-950">
                {notificationItems.length > 99
                  ? "99+"
                  : notificationItems.length}
              </span>
            )}
          </IconButton>

          <div className="phone-wide-tools">
          <IconButton
            label={
              isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"
            }
            onClick={toggleTheme}
          >
            {isDark ? (
              <Sun size={20} aria-hidden="true" />
            ) : (
              <Moon size={20} aria-hidden="true" />
            )}
          </IconButton>
          {onSignOut && (
            <IconButton label="Đăng xuất" onClick={openLogout}>
              <LogOut size={20} aria-hidden="true" />
            </IconButton>
          )}
          </div>
          <button className="phone-options" type="button" aria-haspopup="dialog" aria-expanded={optionsOpen}
            aria-label="Giao diện và tài khoản" onClick={() => setOptionsOpen(true)}>
            <EllipsisVertical size={21} />
          </button>
          </div>
        </div>
      </header>

      {optionsOpen && (
        <ModalShell title="Giao diện và tài khoản" onClose={() => setOptionsOpen(false)}>
          <div className="phone-menu">
            <button type="button" onClick={() => { toggleTheme(); setOptionsOpen(false); }}>
              {isDark ? <Sun size={20}/> : <Moon size={20}/>}
              {isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
            </button>
            {onSignOut && <button type="button" onClick={() => { setOptionsOpen(false); openLogout(); }}>
              <LogOut size={20}/> Đăng xuất
            </button>}
          </div>
        </ModalShell>
      )}
      {showLogout && (
        <ModalShell
          title="Đăng xuất?"
          description="Bạn có chắc muốn đăng xuất khỏi tài khoản hiện tại không?"
          onClose={closeLogout}
        >
          <div aria-busy={isSigningOut}>
            {logoutError && (
              <p
                role="alert"
                className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
              >
                {logoutError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                onClick={closeLogout}
                disabled={isSigningOut}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Ở lại
              </button>

              <button
                type="button"
                onClick={confirmLogout}
                disabled={isSigningOut}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
              >
                {isSigningOut ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Đang đăng xuất…
                  </>
                ) : (
                  <>
                    <LogOut size={18} aria-hidden="true" />
                    Đăng xuất
                  </>
                )}
              </button>
            </div>
          </div>
        </ModalShell>
      )}
      {showNotifications && (
        <ModalShell
          title="Thông báo"
          description="Các lớp sắp đến buổi 5, buổi 9 và buổi 14 trong 14 ngày tới."
          onClose={() => setShowNotifications(false)}
        >
          {notificationItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-8 text-center dark:border-slate-700">
              <Bell
                size={26}
                className="mx-auto text-slate-400"
                aria-hidden="true"
              />

              <p className="mt-3 font-bold">Chưa có lớp đến mốc cần nhắc</p>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Thông báo sẽ cập nhật theo lịch dạy của bạn.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {notificationItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenNotification(item);
                      setShowNotifications(false);
                    }}
                    className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-brand-500"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-bold ${
                        milestoneColors[item.sessionNo] ||
                        "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                      }`}
                    >
                      Buổi {item.sessionNo}
                    </span>
                    <RelativeWeekBadge date={item.date}/>
                    </div>

                    <p className="mt-2 font-bold">{item.title}</p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {formatDate(item.date)}
                      {item.time ? ` · ${item.time}` : ""}
                    </p>

                    <p className="mt-3 text-xs font-bold text-brand-600 dark:text-brand-400">
                      Xem tháng này trên lịch
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ModalShell>
      )}
    </>
  );
}
