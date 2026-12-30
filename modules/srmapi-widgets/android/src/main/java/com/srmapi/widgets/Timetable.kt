package com.srmapi.widgets

import java.util.Calendar
import org.json.JSONArray
import org.json.JSONObject

data class ClassPeriod(val name: String, val room: String, val start: Int, val end: Int)

data class ClassDay(val label: String, val offset: Int, val classes: List<ClassPeriod>)

fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull(::optJSONObject)

fun clock(minutes: Int): String = "${(minutes / 60 + 11) % 12 + 1}:${"%02d".format(minutes % 60)}"

private const val DAY_MINUTES = 24 * 60
const val EARLY_SECONDS = 5

class Timetable(schedule: JSONObject, private val now: Calendar = Calendar.getInstance().apply { add(Calendar.SECOND, EARLY_SECONDS) }) {
  private val days = schedule.optJSONArray("days") ?: JSONArray()
  val minute = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)

  private fun classesIn(offset: Int): List<ClassPeriod> {
    val weekday = (now.get(Calendar.DAY_OF_WEEK) - Calendar.MONDAY + 7 + offset) % 7
    return days.optJSONArray(weekday)?.objects().orEmpty().map { ClassPeriod(it.optString("name"), it.optString("room"), it.optInt("start"), it.optInt("end")) }
  }

  fun nextDay(): ClassDay? {
    val today = classesIn(0)
    if (today.any { it.end > minute }) return ClassDay("Today", 0, today)
    return (1..7).firstNotNullOfOrNull { offset -> classesIn(offset).takeIf { it.isNotEmpty() }?.let { ClassDay(if (offset == 1) "Tomorrow" else nameOf(offset), offset, it) } }
  }

  fun timeOf(minutes: Int): Long {
    val time = now.clone() as Calendar
    time.set(Calendar.HOUR_OF_DAY, minutes / 60)
    time.set(Calendar.MINUTE, minutes % 60)
    time.set(Calendar.SECOND, 0)
    time.set(Calendar.MILLISECOND, 0)
    return time.timeInMillis
  }

  fun nextChange(): Long = timeOf(classesIn(0).flatMap { listOf(it.start, it.end) }.filter { it > minute }.minOrNull() ?: DAY_MINUTES)

  private fun nameOf(offset: Int): String {
    val day = now.clone() as Calendar
    day.add(Calendar.DAY_OF_MONTH, offset)
    return day.getDisplayName(Calendar.DAY_OF_WEEK, Calendar.LONG, java.util.Locale.ENGLISH).orEmpty()
  }
}