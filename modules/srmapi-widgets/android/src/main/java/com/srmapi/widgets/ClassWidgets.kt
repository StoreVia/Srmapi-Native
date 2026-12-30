package com.srmapi.widgets

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import org.json.JSONObject

private const val LONGEST_WINDOW = 600_000L
private const val WINDOW_SHARE = 0.44

abstract class ClassWidget : SrmapiWidget() {
  override val page = "timetable"

  override fun savedAt(data: JSONObject) = data.optJSONObject("schedule")?.optLong("savedAt") ?: 0L

  protected fun timetable(data: JSONObject): Timetable? = data.optJSONObject("schedule")?.let { Timetable(it) }

  protected fun countdown(frame: WidgetFrame, timetable: Timetable, day: ClassDay) {
    if (day.offset != 0) return
    val next = day.classes.firstOrNull { it.start > timetable.minute }
    if (next != null) frame.countdown("Next in", timetable.timeOf(next.start)) else day.classes.lastOrNull()?.let { frame.countdown("Ends in", timetable.timeOf(it.end)) }
  }

  override fun afterUpdate(context: Context, data: JSONObject?) {
    val change = data?.let(::timetable)?.nextChange() ?: return
    val intent = updateIntent(context, javaClass) ?: return
    val pending = PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    val wait = change - System.currentTimeMillis()
    val window = minOf((wait * WINDOW_SHARE).toLong(), LONGEST_WINDOW)
    context.getSystemService(AlarmManager::class.java)?.setWindow(AlarmManager.RTC, change - window, window, pending)
  }
}

class NextClassWidget : ClassWidget() {
  override val title = "Next class"

  override fun fill(frame: WidgetFrame, data: JSONObject) {
    val timetable = timetable(data)
    val day = timetable?.nextDay() ?: return frame.big("No classes", "Your timetable is empty")
    val left = if (day.offset == 0) day.classes.filter { it.end > timetable.minute } else day.classes
    val current = left.first()
    val running = day.offset == 0 && current.start <= timetable.minute
    val time = if (running) "Now, ends ${clock(current.end)}" else "${day.label}, ${clock(current.start)} to ${clock(current.end)}"
    countdown(frame, timetable, day)
    frame.big(current.name, listOf(time, current.room).filter(String::isNotEmpty).joinToString(" | "))
    left.drop(1).forEach { frame.row(WidgetRow(it.name, lead = clock(it.start), value = it.room)) }
  }
}

class TimetableWidget : ClassWidget() {
  override val title = "Timetable"

  override fun fill(frame: WidgetFrame, data: JSONObject) {
    val timetable = timetable(data)
    val day = timetable?.nextDay() ?: return frame.big("No classes", "Your timetable is empty")
    val today = day.offset == 0
    val left = if (today) day.classes.filter { it.end > timetable.minute } else day.classes
    val classes = if (day.classes.size > frame.rows()) left else day.classes
    val next = if (today) left.firstOrNull { it.start > timetable.minute } else left.first()
    frame.retitle("$title, ${if (day.offset < 2) day.label.lowercase() else day.label}")
    countdown(frame, timetable, day)
    classes.forEach {
      val mark = when {
        it == next -> Mark.NEXT
        it !in left -> Mark.PAST
        today && it.start <= timetable.minute -> Mark.NOW
        else -> Mark.NONE
      }
      val note = when (mark) {
        Mark.NOW -> "Now"
        Mark.NEXT -> "Next"
        else -> ""
      }
      frame.row(WidgetRow(it.name, lead = clock(it.start), note = note, value = it.room, mark = mark))
    }
  }
}