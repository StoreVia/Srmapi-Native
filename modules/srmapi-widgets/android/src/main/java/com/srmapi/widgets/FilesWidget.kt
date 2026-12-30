package com.srmapi.widgets

import android.net.Uri
import org.json.JSONArray
import org.json.JSONObject

class FilesWidget : SrmapiWidget() {
  override val title = "Files"
  override val page = "files"

  override fun savedAt(data: JSONObject) = data.optJSONObject("schedule")?.optLong("savedAt") ?: 0L

  override fun fill(frame: WidgetFrame, data: JSONObject) {
    val subjects = (data.optJSONObject("schedule")?.optJSONArray("subjects") ?: JSONArray()).objects()
    if (subjects.isEmpty()) return frame.big("No subjects yet", "Open the app to search all files")
    subjects.forEach { subject ->
      val code = subject.optString("code")
      frame.row(WidgetRow(subject.optString("name"), value = code, page = "$page?subject=${Uri.encode(code)}"))
    }
  }
}