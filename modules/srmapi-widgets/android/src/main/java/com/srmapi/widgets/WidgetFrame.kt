package com.srmapi.widgets

import android.content.Context
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews

enum class Mark { NONE, PAST, NOW, NEXT }

data class WidgetRow(val name: String, val lead: String = "", val note: String = "", val value: String = "", val valueColor: Int? = null, val mark: Mark = Mark.NONE, val page: String? = null)

class WidgetFrame(private val context: Context, private val views: RemoteViews, val look: WidgetLook, private var space: Int) {
  fun rows(): Int = space / ROW_HEIGHT

  fun retitle(title: String) = views.setTextViewText(R.id.widget_title, title)

  fun summary(text: String, color: Int) {
    views.setTextViewText(R.id.widget_summary, text)
    views.setTextColor(R.id.widget_summary, color)
  }

  fun countdown(label: String, target: Long) {
    views.setChronometerCountDown(R.id.widget_timer, true)
    views.setChronometer(R.id.widget_timer, SystemClock.elapsedRealtime() + target - System.currentTimeMillis(), "$label %s", true)
    views.setTextColor(R.id.widget_timer, look.text)
    views.setViewVisibility(R.id.widget_timer, View.VISIBLE)
  }

  fun big(value: String, detail: String, color: Int = look.text) {
    val row = RemoteViews(context.packageName, R.layout.srmapi_widget_big)
    row.setTextViewText(R.id.big_value, value)
    row.setTextColor(R.id.big_value, color)
    row.setTextViewText(R.id.big_detail, detail)
    row.setTextColor(R.id.big_detail, look.muted)
    views.addView(R.id.widget_rows, row)
    space -= BIG_HEIGHT
  }

  fun row(content: WidgetRow) {
    if (space < ROW_HEIGHT) return
    val row = RemoteViews(context.packageName, R.layout.srmapi_widget_row)
    val running = content.mark == Mark.NOW
    val side = if (running) look.onButton else look.muted
    row.setTextViewText(R.id.row_lead, content.lead)
    row.setViewVisibility(R.id.row_lead, if (content.lead.isEmpty()) View.GONE else View.VISIBLE)
    row.setTextColor(R.id.row_lead, side)
    row.setTextViewText(R.id.row_name, content.name)
    row.setTextColor(R.id.row_name, if (running) look.onButton else if (content.mark == Mark.PAST) look.muted else look.text)
    row.setTextViewText(R.id.row_note, content.note)
    row.setTextColor(R.id.row_note, side)
    row.setTextViewText(R.id.row_value, content.value)
    row.setTextColor(R.id.row_value, content.valueColor ?: side)
    if (running) row.setInt(R.id.row_root, "setBackgroundResource", look.now)
    if (content.mark == Mark.NEXT) row.setInt(R.id.row_root, "setBackgroundResource", look.next)
    content.page?.let { row.setOnClickPendingIntent(R.id.row_root, SrmapiWidget.open(context, it)) }
    views.addView(R.id.widget_rows, row)
    space -= ROW_HEIGHT
  }

  private companion object {
    const val ROW_HEIGHT = 22
    const val BIG_HEIGHT = 42
  }
}