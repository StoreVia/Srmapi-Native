package com.srmapi.widgets

import org.json.JSONArray
import org.json.JSONObject

private const val REQUIRED = 75.0
private const val LIST_ROWS = 6

class AttendanceWidget : SrmapiWidget() {
  override val title = "Attendance"
  override val page = "attendance"

  override fun savedAt(data: JSONObject) = data.optJSONObject("attendance")?.optLong("savedAt") ?: 0L

  override fun fill(frame: WidgetFrame, data: JSONObject) {
    val attendance = data.optJSONObject("attendance") ?: return
    val subjects = (attendance.optJSONArray("subjects") ?: JSONArray()).objects()
    if (subjects.isEmpty()) return frame.big("No attendance yet", "The college site has not marked any class")
    val overall = attendance.optDouble("overall")
    frame.summary("$overall%", colorOf(frame, overall))
    val fits = frame.rows()
    if (fits < LIST_ROWS && subjects.size > fits) {
      val lowest = subjects.first()
      return frame.big(lowest.optString("name"), "${lowest.optDouble("percentage")}% | ${leftOf(lowest)}", colorOf(frame, lowest.optDouble("percentage")))
    }
    val shown = if (subjects.size > fits) subjects.take(fits - 1) else subjects
    shown.forEach { subject ->
      val percentage = subject.optDouble("percentage")
      frame.row(WidgetRow(subject.optString("name"), note = leftOf(subject), value = "$percentage%", valueColor = colorOf(frame, percentage)))
    }
    if (shown.size < subjects.size) frame.row(WidgetRow("${subjects.size - shown.size} more, make the widget taller", mark = Mark.PAST))
  }

  private fun leftOf(subject: JSONObject): String {
    val attend = subject.optInt("attend")
    return if (attend > 0) "Attend $attend" else "Skip ${subject.optInt("skip")}"
  }

  private fun colorOf(frame: WidgetFrame, percentage: Double) = if (percentage < REQUIRED) frame.look.danger else frame.look.text
}