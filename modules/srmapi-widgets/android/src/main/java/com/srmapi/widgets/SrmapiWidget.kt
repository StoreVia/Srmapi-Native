package com.srmapi.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.text.format.DateUtils
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject

abstract class SrmapiWidget : AppWidgetProvider() {
  protected abstract val title: String
  protected abstract val page: String

  protected abstract fun savedAt(data: JSONObject): Long
  protected abstract fun fill(frame: WidgetFrame, data: JSONObject)
  protected open fun afterUpdate(context: Context, data: JSONObject?) = Unit

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val data = WidgetStore.read(context)
    ids.forEach { manager.updateAppWidget(it, draw(context, manager.getAppWidgetOptions(it), data)) }
    afterUpdate(context, data)
  }

  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) {
    manager.updateAppWidget(id, draw(context, options, WidgetStore.read(context)))
  }

  private fun draw(context: Context, options: Bundle, data: JSONObject?): RemoteViews {
    val look = WidgetLook.of(context, data?.optString("theme") ?: "dark")
    val views = RemoteViews(context.packageName, R.layout.srmapi_widget)
    val saved = data?.let { savedAt(it) } ?: 0L
    views.setInt(R.id.widget_root, "setBackgroundResource", look.background)
    views.setTextViewText(R.id.widget_title, title)
    views.setTextColor(R.id.widget_title, look.muted)
    views.setTextViewText(R.id.widget_summary, "")
    views.setViewVisibility(R.id.widget_timer, View.GONE)
    views.setTextColor(R.id.widget_updated, look.muted)
    views.setTextViewText(R.id.widget_updated, if (saved > 0) "Updated ${describe(context, saved)}" else "")
    views.setInt(R.id.widget_refresh, "setBackgroundResource", look.button)
    views.setTextColor(R.id.widget_refresh, look.onButton)
    views.setTextViewText(R.id.widget_refresh, if (data == null) "Open app" else "Refresh now")
    views.setOnClickPendingIntent(R.id.widget_root, open(context, page))
    views.setOnClickPendingIntent(R.id.widget_refresh, open(context, "$page?refresh=${System.currentTimeMillis()}"))
    views.removeAllViews(R.id.widget_rows)

    val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT).takeIf { it > 0 } ?: 180
    val frame = WidgetFrame(context, views, look, height - FRAME_HEIGHT)
    when {
      data == null -> frame.big("Not signed in", "Open the app and sign in")
      saved == 0L -> frame.big("Nothing saved yet", "Tap Refresh now")
      else -> fill(frame, data)
    }
    return views
  }

  private fun describe(context: Context, time: Long): String {
    val flags = if (DateUtils.isToday(time)) DateUtils.FORMAT_SHOW_TIME else DateUtils.FORMAT_SHOW_TIME or DateUtils.FORMAT_SHOW_DATE or DateUtils.FORMAT_ABBREV_MONTH
    return DateUtils.formatDateTime(context, time, flags)
  }

  companion object {
    private const val FRAME_HEIGHT = 60
    private val ALL = listOf(NextClassWidget::class.java, TimetableWidget::class.java, AttendanceWidget::class.java, FilesWidget::class.java)

    fun open(context: Context, page: String): PendingIntent {
      val intent = Intent(Intent.ACTION_VIEW, Uri.parse("srmapi:///$page")).setPackage(context.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    fun updateIntent(context: Context, widget: Class<out SrmapiWidget>): Intent? {
      val ids = AppWidgetManager.getInstance(context)?.getAppWidgetIds(ComponentName(context, widget)) ?: return null
      return if (ids.isEmpty()) null else Intent(context, widget).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
    }

    fun updateAll(context: Context) = ALL.forEach { widget -> updateIntent(context, widget)?.let(context::sendBroadcast) }
  }
}