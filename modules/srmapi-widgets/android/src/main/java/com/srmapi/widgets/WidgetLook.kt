package com.srmapi.widgets

import android.content.Context
import android.content.res.Configuration
import android.graphics.Color

class WidgetLook private constructor(val background: Int, val now: Int, val next: Int, val button: Int, val onButton: Int, val text: Int, val muted: Int, val danger: Int) {
  companion object {
    private val DARK = WidgetLook(R.drawable.srmapi_widget_dark, R.drawable.srmapi_widget_now_dark, R.drawable.srmapi_widget_next_dark, R.drawable.srmapi_widget_button_dark, Color.BLACK, Color.parseColor("#FAFAFA"), Color.parseColor("#A3A3A3"), Color.parseColor("#F87171"))
    private val LIGHT = WidgetLook(R.drawable.srmapi_widget_light, R.drawable.srmapi_widget_now_light, R.drawable.srmapi_widget_next_light, R.drawable.srmapi_widget_button_light, Color.WHITE, Color.parseColor("#0F172A"), Color.parseColor("#64748B"), Color.parseColor("#DC2626"))

    fun of(context: Context, theme: String): WidgetLook {
      val night = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
      return if (theme == "dark" || (theme != "light" && night)) DARK else LIGHT
    }
  }
}