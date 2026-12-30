package com.srmapi.widgets

import android.content.Context
import org.json.JSONObject

object WidgetStore {
  private const val FILE = "srmapi_widgets"
  private const val KEY = "data"

  private fun preferences(context: Context) = context.getSharedPreferences(FILE, Context.MODE_PRIVATE)

  fun save(context: Context, data: String) = preferences(context).edit().putString(KEY, data).apply()

  fun clear(context: Context) = preferences(context).edit().clear().apply()

  fun read(context: Context): JSONObject? = preferences(context).getString(KEY, null)?.let { runCatching { JSONObject(it) }.getOrNull() }
}